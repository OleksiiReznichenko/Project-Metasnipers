import { defineStore } from 'pinia'
import {
    checkTransaction,
    connectDemoWallet,
    daysLeft,
    DemoChainError,
    DEMO_WALLET_BALANCE_ETH,
    isTokenActive,
    nowSeconds,
    purchaseToken,
    renewToken,
    totalCostEth,
} from '@/services/demoChain'
import type { DemoChainErrorCode, DemoReceipt, DemoToken, DemoTransactionKind, DemoWallet } from '@/services/demoChain'
import { loadDemoState, saveDemoState } from '@/services/demoStorage'
import { formatDays } from '@/utils/format'
import { useNotificationsStore } from './notifications'

// State of the simulated "buy / renew a MetaSniper token" flow (the original
// site linked to OpenSea instead). The rules are enforced here, not only by
// the dialog's buttons:
// - only one transaction can be pending at a time, and closing the dialog
//   doesn't cancel it — reopening the dialog shows it again;
// - while it's pending the wallet can't be connected, disconnected or topped up;
// - a transaction's result is applied in one step, so a failure changes nothing.

export type TokenDialogMode = DemoTransactionKind;
export type TokenDialogStep = 'connect' | 'review' | 'confirm' | 'pending' | 'success' | 'error';

export interface DialogError {
    code: DemoChainErrorCode | 'UNKNOWN';
    message: string;
}

interface State {
    wallet: DemoWallet | null;
    token: DemoToken | null;
    lastReceipt: DemoReceipt | null;
    /** Current time in Unix seconds, refreshed by tick() so expiry-based getters stay current. */
    now: number;
    dialogOpen: boolean;
    mode: TokenDialogMode;
    step: TokenDialogStep;
    connecting: boolean;
    /** Kind of the transaction that is waiting for its simulated confirmation. */
    pending: DemoTransactionKind | null;
    error: DialogError | null;
}

const toDialogError = (e: unknown): DialogError =>
    e instanceof DemoChainError
        ? { code: e.code, message: e.message }
        : { code: 'UNKNOWN', message: 'The transaction failed and nothing was charged. Please try again.' };

export const useDemoTokenStore = defineStore({
    id: 'demoTokenStore',

    state: (): State => ({
        ...loadDemoState(),
        now: nowSeconds(),
        dialogOpen: false,
        mode: 'purchase',
        step: 'connect',
        connecting: false,
        pending: null,
        error: null,
    }),

    getters: {
        daysLeft: (state): number => daysLeft(state.token, state.now),
        hasToken: (state): boolean => state.token !== null,
        isActive: (state): boolean => isTokenActive(state.token, state.now),
        totalCost: (): number => totalCostEth(),
        /** true while a wallet connection or a transaction is in progress */
        busy: (state): boolean => state.pending !== null || state.connecting,
    },

    actions: {
        persist(): void {
            saveDemoState({ wallet: this.wallet, token: this.token, lastReceipt: this.lastReceipt });
        },

        tick(now: number = nowSeconds()): void {
            this.now = now;
        },

        openDialog(mode: TokenDialogMode): void {
            this.tick();
            this.dialogOpen = true;
            if (this.pending) return; // keep showing the transaction in progress
            this.mode = mode;
            this.error = null;
            this.step = this.wallet ? 'review' : 'connect';
        },

        closeDialog(): void {
            // A pending transaction keeps running and finishes in the background.
            this.dialogOpen = false;
        },

        switchMode(mode: TokenDialogMode): void {
            if (this.busy) return;
            this.mode = mode;
            this.error = null;
            this.step = this.wallet ? 'review' : 'connect';
        },

        async connectWallet(): Promise<void> {
            if (this.busy || this.wallet) return;
            this.connecting = true;
            this.error = null;
            try {
                this.wallet = await connectDemoWallet();
                this.persist();
                if (this.step === 'connect') this.step = 'review';
            } finally {
                this.connecting = false;
            }
        },

        rejectConnection(): void {
            if (this.busy || this.wallet) return;
            this.error = { code: 'USER_REJECTED', message: 'You rejected the connection request.' };
            this.step = 'error';
        },

        /** Forgets the demo wallet together with its simulated balance and token. */
        disconnectWallet(): boolean {
            if (this.busy) return false;
            this.wallet = null;
            this.token = null;
            this.lastReceipt = null;
            this.error = null;
            this.persist();
            this.step = 'connect';
            useNotificationsStore().notify('info', 'Demo wallet disconnected', 'Its balance and token were cleared.');
            return true;
        },

        topUpWallet(): void {
            if (!this.wallet || this.busy) return;
            this.wallet = { ...this.wallet, balanceEth: DEMO_WALLET_BALANCE_ETH };
            this.persist();
            this.error = null;
            this.step = 'review';
        },

        /** Validates the request and shows the demo wallet's confirmation prompt. */
        requestTransaction(): void {
            if (this.busy) return;
            if (!this.wallet) {
                this.step = 'connect';
                return;
            }
            try {
                checkTransaction(this.mode, this.wallet, this.token);
            } catch (e) {
                this.error = toDialogError(e);
                this.step = 'error';
                return;
            }
            this.error = null;
            this.step = 'confirm';
        },

        rejectTransaction(): void {
            if (this.step !== 'confirm' || this.pending) return;
            this.error = { code: 'USER_REJECTED', message: 'You rejected the request. Nothing was charged.' };
            this.step = 'error';
        },

        async confirmTransaction(): Promise<void> {
            // Only one transaction at a time, and only from the wallet prompt.
            if (this.pending || this.step !== 'confirm' || !this.wallet) return;
            const kind = this.mode;
            const wallet = this.wallet;
            this.pending = kind;
            this.step = 'pending';
            try {
                const receipt = kind === 'renewal'
                    ? await renewToken(wallet, this.token)
                    : await purchaseToken(wallet, this.token);
                // The wallet can't change while a transaction is pending
                // (see disconnectWallet); this only guards that invariant.
                const current = this.wallet;
                if (!current || current.address !== receipt.from) throw new Error('The demo wallet changed during the transaction.');

                this.wallet = { ...current, balanceEth: receipt.balanceAfterEth };
                this.token = receipt.token;
                this.lastReceipt = receipt;
                this.persist();
                this.tick();
                this.step = 'success';
                useNotificationsStore().notify('success',
                    kind === 'renewal' ? 'Token renewed' : 'Token purchased',
                    `Token #${receipt.token.id} is active for ${formatDays(this.daysLeft)}.`);
            } catch (e) {
                this.error = toDialogError(e);
                this.step = 'error';
            } finally {
                this.pending = null;
            }
        },

        retry(): void {
            if (this.busy) return;
            this.error = null;
            this.step = this.wallet ? 'review' : 'connect';
        },
    },
});
