import { afterEach, beforeEach, describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { setActivePinia, createPinia } from 'pinia'
import { useDemoTokenStore } from '@/stores/demoToken'
import { nowSeconds } from '@/services/demoChain'
import { STORAGE_KEY, parseDemoState, saveDemoState } from '@/services/demoStorage'
import { createBlockedStorage, DAY, setupDemo, teardownDemo } from './helpers'

type Store = ReturnType<typeof useDemoTokenStore>;

const saved = () => parseDemoState(localStorage.getItem(STORAGE_KEY));

/** Sets the demo wallet's balance directly (the UI can only top it up). */
const setBalance = (store: Store, balanceEth: number): void => {
    assert.ok(store.wallet);
    store.$patch({ wallet: { ...store.wallet, balanceEth } });
};

const tokenOf = (store: Store) => {
    assert.ok(store.token);
    return store.token;
};

/** Opens the dialog and connects a fresh demo wallet (0.5 ETH). */
async function connected(): Promise<Store> {
    const store = useDemoTokenStore();
    store.openDialog('purchase');
    await store.connectWallet();
    return store;
}

/** Runs a whole purchase through the dialog steps. */
async function withToken(): Promise<Store> {
    const store = await connected();
    store.requestTransaction();
    await store.confirmTransaction();
    assert.equal(store.step, 'success');
    return store;
}

describe('demo token store', () => {
    beforeEach(() => setupDemo());
    afterEach(teardownDemo);

    describe('wallet', () => {
        it('connects a throwaway wallet with the starting balance', async () => {
            const store = useDemoTokenStore();
            store.openDialog('purchase');
            assert.equal(store.step, 'connect');
            await store.connectWallet();
            assert.match(store.wallet?.address ?? '', /^0x[0-9a-f]{40}$/);
            assert.equal(store.wallet?.balanceEth, 0.5);
            assert.equal(store.step, 'review');
            assert.deepEqual(saved().wallet, store.wallet);
        });

        it('a rejected connection request connects nothing', () => {
            const store = useDemoTokenStore();
            store.openDialog('purchase');
            store.rejectConnection();
            assert.equal(store.wallet, null);
            assert.equal(store.step, 'error');
            assert.equal(store.error?.code, 'USER_REJECTED');
            assert.equal(localStorage.getItem(STORAGE_KEY), null);
            store.retry();
            assert.equal(store.step, 'connect');
        });

        it('a second connection request does not replace the wallet', async () => {
            const store = await connected();
            const address = store.wallet?.address;
            await store.connectWallet();
            assert.equal(store.wallet?.address, address);
        });

        it('disconnecting forgets the wallet, its token and the saved state', async () => {
            const store = await withToken();
            assert.equal(store.disconnectWallet(), true);
            assert.equal(store.wallet, null);
            assert.equal(store.token, null);
            assert.equal(store.lastReceipt, null);
            assert.equal(store.step, 'connect');
            assert.equal(localStorage.getItem(STORAGE_KEY), null);
        });
    });

    describe('purchase', () => {
        it('buys a 30-day token and charges price plus fee once', async () => {
            const store = await connected();
            store.requestTransaction();
            assert.equal(store.step, 'confirm');
            await store.confirmTransaction();

            assert.equal(store.step, 'success');
            assert.equal(store.pending, null);
            assert.equal(store.wallet?.balanceEth, 0.4099);
            assert.equal(store.totalCost, 0.0901);
            assert.equal(store.lastReceipt?.kind, 'purchase');
            assert.equal(store.lastReceipt?.costEth, 0.0901);
            assert.equal(store.daysLeft, 30);
            assert.equal(store.isActive, true);
            assert.deepEqual(saved(), { wallet: store.wallet, token: store.token, lastReceipt: store.lastReceipt });
        });

        it('stops at the funds check when the wallet cannot afford it', async () => {
            const store = await connected();
            setBalance(store, 0.05);
            store.requestTransaction();
            assert.equal(store.step, 'error');
            assert.equal(store.error?.code, 'INSUFFICIENT_FUNDS');
            assert.equal(store.token, null);

            store.topUpWallet();
            assert.equal(store.wallet?.balanceEth, 0.5);
            assert.equal(store.step, 'review');
        });

        it('a rejected purchase charges nothing', async () => {
            const store = await connected();
            store.requestTransaction();
            store.rejectTransaction();
            assert.equal(store.step, 'error');
            assert.equal(store.error?.code, 'USER_REJECTED');
            assert.equal(store.wallet?.balanceEth, 0.5);
            assert.equal(store.token, null);
            assert.equal(saved().wallet?.balanceEth, 0.5);
        });

        it('confirming twice starts a single transaction', async () => {
            const store = await connected();
            store.requestTransaction();
            await Promise.all([store.confirmTransaction(), store.confirmTransaction()]);
            assert.equal(store.wallet?.balanceEth, 0.4099);
        });

        it('cannot be confirmed without the wallet prompt', async () => {
            const store = await connected();
            await store.confirmTransaction();
            assert.equal(store.step, 'review');
            assert.equal(store.wallet?.balanceEth, 0.5);
        });

        // Regression: closing the dialog while pending used to let a second
        // purchase start — two charges (0.5 → 0.3198 ETH) for a single token.
        it('reopening the dialog during a pending purchase shows it instead of starting another', async () => {
            const store = await connected();
            store.requestTransaction();
            const first = store.confirmTransaction();

            store.closeDialog();
            assert.equal(store.pending, 'purchase');
            store.openDialog('purchase');
            assert.equal(store.dialogOpen, true);
            assert.equal(store.step, 'pending');

            store.requestTransaction();
            await store.confirmTransaction();
            await first;

            assert.equal(store.step, 'success');
            assert.equal(store.wallet?.balanceEth, 0.4099);
            assert.ok(store.token);
            assert.equal(store.lastReceipt?.token.id, store.token?.id);
        });

        it('a wallet holds one token: buying another is refused and offers renewal', async () => {
            const store = await withToken();
            store.openDialog('purchase');
            assert.equal(store.step, 'review');
            store.requestTransaction();
            assert.equal(store.step, 'error');
            assert.equal(store.error?.code, 'ALREADY_OWNED');
            assert.equal(store.wallet?.balanceEth, 0.4099);

            store.switchMode('renewal');
            assert.equal(store.mode, 'renewal');
            assert.equal(store.step, 'review');
        });

        it('a transaction that fails on confirmation changes nothing', async () => {
            const store = await connected();
            store.requestTransaction();
            // the balance drops between the prompt and the confirmation
            setBalance(store, 0.01);
            store.persist();
            await store.confirmTransaction();

            assert.equal(store.step, 'error');
            assert.equal(store.error?.code, 'INSUFFICIENT_FUNDS');
            assert.equal(store.pending, null);
            assert.equal(store.busy, false);
            assert.equal(store.wallet?.balanceEth, 0.01);
            assert.equal(store.token, null);
            assert.equal(store.lastReceipt, null);
            assert.deepEqual(saved(), { wallet: store.wallet, token: null, lastReceipt: null });
        });
    });

    describe('renewal', () => {
        it('adds 30 days to the current expiry and charges once', async () => {
            const store = await withToken();
            const { id, expiresAt } = tokenOf(store);
            store.openDialog('renewal');
            store.requestTransaction();
            await store.confirmTransaction();

            assert.equal(store.step, 'success');
            assert.equal(store.token?.id, id);
            assert.equal(store.token?.expiresAt, expiresAt + 30 * DAY);
            assert.equal(store.wallet?.balanceEth, 0.3198);
            assert.equal(store.lastReceipt?.kind, 'renewal');
            assert.equal(store.daysLeft, 60);
        });

        it('resumes an expired token from today', async () => {
            const store = await connected();
            const now = nowSeconds();
            store.$patch({ token: { id: 77, mintedAt: now - 40 * DAY, expiresAt: now - 10 * DAY } });
            assert.equal(store.isActive, false);
            assert.equal(store.daysLeft, 0);

            store.openDialog('renewal');
            store.requestTransaction();
            await store.confirmTransaction();
            assert.equal(store.isActive, true);
            assert.equal(store.daysLeft, 30);
        });

        it('is refused when the wallet holds no token', async () => {
            const store = await connected();
            store.openDialog('renewal');
            assert.equal(store.step, 'review');
            store.requestTransaction();
            assert.equal(store.step, 'error');
            assert.equal(store.error?.code, 'NO_TOKEN');
            assert.equal(store.wallet?.balanceEth, 0.5);
        });

        it('is refused when the wallet cannot afford it', async () => {
            const store = await withToken();
            const expiresAt = store.token?.expiresAt;
            setBalance(store, 0.09);
            store.openDialog('renewal');
            store.requestTransaction();
            assert.equal(store.error?.code, 'INSUFFICIENT_FUNDS');
            assert.equal(store.token?.expiresAt, expiresAt);
        });

        it('a rejected renewal changes nothing', async () => {
            const store = await withToken();
            const expiresAt = store.token?.expiresAt;
            store.openDialog('renewal');
            store.requestTransaction();
            store.rejectTransaction();
            assert.equal(store.error?.code, 'USER_REJECTED');
            assert.equal(store.token?.expiresAt, expiresAt);
            assert.equal(store.wallet?.balanceEth, 0.4099);
        });

        it('cannot start while a purchase is pending', async () => {
            const store = await connected();
            store.requestTransaction();
            const purchase = store.confirmTransaction();

            store.closeDialog();
            store.openDialog('renewal');
            assert.equal(store.mode, 'purchase');
            store.switchMode('renewal');
            assert.equal(store.mode, 'purchase');
            await store.confirmTransaction();
            await purchase;

            assert.equal(store.lastReceipt?.kind, 'purchase');
            assert.equal(store.wallet?.balanceEth, 0.4099);
            assert.equal(store.daysLeft, 30);
        });
    });

    describe('wallet during a pending transaction', () => {
        // Regression: disconnecting while pending made the transaction end with
        // a generic "failed" error after it had already gone through.
        it('cannot be disconnected, replaced or topped up', async () => {
            const store = await connected();
            const address = store.wallet?.address;
            store.requestTransaction();
            const pending = store.confirmTransaction();

            assert.equal(store.busy, true);
            assert.equal(store.disconnectWallet(), false);
            store.topUpWallet();
            await store.connectWallet();
            store.retry();
            assert.equal(store.wallet?.address, address);
            assert.equal(store.step, 'pending');

            await pending;
            assert.equal(store.step, 'success');
            assert.equal(store.error, null);
            assert.equal(store.wallet?.balanceEth, 0.4099);
            assert.ok(store.token);
        });
    });

    describe('expiry', () => {
        it('days left and the expired state follow the clock without a reload', async () => {
            const store = await withToken();
            const { mintedAt, expiresAt } = tokenOf(store);
            store.tick(mintedAt + 29 * DAY + 1);
            assert.equal(store.daysLeft, 1);
            assert.equal(store.isActive, true);
            store.tick(expiresAt - 1);
            assert.equal(store.isActive, true);
            store.tick(expiresAt);
            assert.equal(store.daysLeft, 0);
            assert.equal(store.isActive, false);
        });
    });

    describe('persistence', () => {
        it('restores the wallet and token after a reload', async () => {
            const store = await withToken();
            const { wallet, token, lastReceipt } = store;
            setActivePinia(createPinia());
            const reloaded = useDemoTokenStore();
            assert.deepEqual(reloaded.wallet, wallet);
            assert.deepEqual(reloaded.token, token);
            assert.deepEqual(reloaded.lastReceipt, lastReceipt);
            assert.equal(reloaded.isActive, true);
            reloaded.openDialog('renewal');
            assert.equal(reloaded.step, 'review');
        });

        it('restores an expired token as expired', () => {
            const now = nowSeconds();
            saveDemoState({
                wallet: { address: `0x${'12'.repeat(20)}`, balanceEth: 0.3198 },
                token: { id: 9, mintedAt: now - 60 * DAY, expiresAt: now - DAY },
                lastReceipt: null,
            });
            const store = useDemoTokenStore();
            assert.equal(store.hasToken, true);
            assert.equal(store.isActive, false);
        });

        it('starts clean from corrupted saved data', () => {
            localStorage.setItem(STORAGE_KEY, '{"wallet":{"address":"0x1","balanceEth":"lots"}');
            const store = useDemoTokenStore();
            assert.equal(store.wallet, null);
            store.openDialog('purchase');
            assert.equal(store.step, 'connect');
        });

        it('still works when the browser blocks storage', async () => {
            setupDemo(createBlockedStorage());
            const store = await withToken();
            assert.equal(store.wallet?.balanceEth, 0.4099);
            assert.ok(store.token);
        });
    });
});
