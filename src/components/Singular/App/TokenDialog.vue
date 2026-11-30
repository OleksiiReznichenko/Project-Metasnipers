<script setup lang="ts">
// Simulated "get / renew a MetaSniper token" dialog. The original buttons
// linked to the OpenSea collection; here the wallet, its prompts and the block
// confirmation are simulated locally — no wallet, key or payment is involved.
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { storeToRefs } from 'pinia';
import { useDemoTokenStore } from '@/stores/demoToken';
import { useNotificationsStore } from '@/stores/notifications';
import { DEMO_WALLET_BALANCE_ETH, NETWORK_FEE_ETH, RENEWAL_DAYS, TOKEN_PRICE_ETH, shortAddress } from '@/services/demoChain';
import { copyText } from '@/utils/clipboard';
import { formatDays } from '@/utils/format';
import { lockScroll, unlockScroll } from '@/utils/scroll';
import BtnRed from '@/components/Reusable/Button/BtnRed.vue';
import tokenImage from '@/assets/img/MintToken/headerImage.png';

const store = useDemoTokenStore();
const notifications = useNotificationsStore();
const { dialogOpen, mode, step, wallet, token, lastReceipt, connecting, error } = storeToRefs(store);

const dialog = ref<HTMLDialogElement | null>(null);
let returnFocusTo: HTMLElement | null = null;

const title = computed(() => (mode.value === 'renewal' ? 'Renew your token' : 'Get a MetaSniper token'));

const formatDate = (unixSeconds: number): string =>
    new Date(unixSeconds * 1000).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

const eth = (value: number): string => `${value.toFixed(4).replace(/0+$/, '').replace(/\.$/, '')} ETH`;

const copy = async (value: string, label: string): Promise<void> => {
    const ok = await copyText(value);
    if (ok) notifications.notify('success', `${label} copied`, value.length > 24 ? `${value.slice(0, 22)}…` : value, 2500);
    else notifications.notify('error', 'Copy failed', 'Your browser blocked clipboard access.');
};

const copyExpiration = (): void => {
    if (token.value) copy(String(token.value.expiresAt), 'Expiration timestamp');
};

const copyTxHash = (): void => {
    if (lastReceipt.value) copy(lastReceipt.value.txHash, 'Transaction hash');
};

watch(dialogOpen, async (open) => {
    const el = dialog.value;
    if (!el) return;
    if (open && !el.open) {
        returnFocusTo = document.activeElement as HTMLElement | null;
        lockScroll('token-dialog');
        el.showModal();
        await nextTick();
        el.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    } else if (!open && el.open) {
        el.close();
    }
});

// Fired by Escape, by close() and by the close button.
const onClose = (): void => {
    unlockScroll('token-dialog');
    if (dialogOpen.value) store.closeDialog();
    returnFocusTo?.focus?.();
    returnFocusTo = null;
};

// Clicking the backdrop (the <dialog> element itself, outside the panel) closes it.
const onDialogClick = (e: MouseEvent): void => {
    if (e.target === dialog.value) store.closeDialog();
};

// Move focus to the primary action of every new step for keyboard and screen reader users.
watch(step, async () => {
    if (!dialogOpen.value) return;
    await nextTick();
    dialog.value?.querySelector<HTMLElement>('[data-autofocus]')?.focus();
});

// Keep "days left" and the expiry state current while the page stays open.
let clock = 0;
const onVisibilityChange = (): void => {
    if (document.visibilityState === 'visible') store.tick();
};

onMounted(() => {
    clock = window.setInterval(() => store.tick(), 30 * 1000);
    document.addEventListener('visibilitychange', onVisibilityChange);
});

onBeforeUnmount(() => {
    window.clearInterval(clock);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    unlockScroll('token-dialog');
});
</script>

<template>
    <dialog ref="dialog" class="token-dialog" aria-labelledby="token-dialog-title"
        aria-describedby="token-dialog-disclaimer" @close="onClose" @click="onDialogClick">
        <div class="token-dialog__panel">
            <header class="token-dialog__header">
                <img class="token-dialog__token" :src="tokenImage" alt="" width="64" height="64">
                <div>
                    <p class="token-dialog__badge">Demo</p>
                    <h2 id="token-dialog-title" class="token-dialog__title">{{ title }}</h2>
                </div>
                <button type="button" class="token-dialog__close" aria-label="Close dialog" @click="store.closeDialog()">
                    <svg width="16" height="16" viewBox="0 0 18 18" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
                        <path d="M1 1L17 17M17 1L1 17" stroke="currentColor" stroke-width="2.5" />
                    </svg>
                </button>
            </header>

            <p id="token-dialog-disclaimer" class="token-dialog__disclaimer">
                Everything here runs in your browser with a demo wallet. No real crypto is used, and you'll never be
                asked for a seed phrase or private key.
            </p>

            <div class="token-dialog__body" aria-live="polite">
                <!-- 1. Connect: simulated wallet connection request -->
                <section v-if="step === 'connect'" class="token-dialog__step">
                    <div class="token-dialog__wallet-prompt" role="group" aria-label="Demo wallet connection request">
                        <p class="token-dialog__prompt-title">Demo wallet · connection request</p>
                        <p class="token-dialog__text">Connect a demo wallet with {{ eth(DEMO_WALLET_BALANCE_ETH) }} of
                            test funds? It only exists in this browser.</p>
                        <div class="token-dialog__prompt-actions">
                            <button type="button" class="token-dialog__secondary" :disabled="connecting"
                                @click="store.rejectConnection()">Reject</button>
                            <button type="button" class="token-dialog__primary" :disabled="connecting" data-autofocus
                                @click="store.connectWallet()">{{ connecting ? 'Connecting…' : 'Connect' }}</button>
                        </div>
                    </div>
                </section>

                <!-- 2. Review -->
                <section v-else-if="step === 'review'" class="token-dialog__step">
                    <template v-if="mode === 'renewal' && !token">
                        <p class="token-dialog__empty">This wallet doesn't have a token to renew yet.</p>
                        <div class="token-dialog__actions">
                            <BtnRed text="Buy a token" data-autofocus @click="store.switchMode('purchase')" />
                        </div>
                    </template>
                    <template v-else-if="mode === 'purchase' && token">
                        <p class="token-dialog__empty">This wallet already has token #{{ token.id }}
                            ({{ store.isActive ? `${formatDays(store.daysLeft)} left` : 'expired' }}). Renew it to add
                            {{ RENEWAL_DAYS }} more days.</p>
                        <div class="token-dialog__actions">
                            <BtnRed text="Renew instead" data-autofocus @click="store.switchMode('renewal')" />
                        </div>
                    </template>
                    <template v-else>
                        <dl class="token-dialog__summary">
                            <div v-if="mode === 'renewal' && token">
                                <dt>Token</dt>
                                <dd>#{{ token.id }} · {{ store.isActive ? `${formatDays(store.daysLeft)} left` : 'expired' }}</dd>
                            </div>
                            <div v-else>
                                <dt>Item</dt>
                                <dd>MetaSniper access token</dd>
                            </div>
                            <div>
                                <dt>{{ mode === 'renewal' ? 'Extension' : 'Duration' }}</dt>
                                <dd>{{ mode === 'renewal' ? '+' : '' }}{{ RENEWAL_DAYS }} days</dd>
                            </div>
                            <div>
                                <dt>Price</dt>
                                <dd>{{ eth(TOKEN_PRICE_ETH) }}</dd>
                            </div>
                            <div>
                                <dt>Network fee</dt>
                                <dd>{{ eth(NETWORK_FEE_ETH) }}</dd>
                            </div>
                            <div class="token-dialog__total">
                                <dt>Total</dt>
                                <dd>{{ eth(store.totalCost) }}</dd>
                            </div>
                        </dl>
                        <div class="token-dialog__actions">
                            <BtnRed :text="mode === 'renewal' ? 'Renew token' : 'Buy token'" data-autofocus
                                @click="store.requestTransaction()" />
                        </div>
                    </template>
                    <p v-if="wallet" class="token-dialog__wallet">
                        Demo wallet <code>{{ shortAddress(wallet.address) }}</code> · balance {{ eth(wallet.balanceEth) }}
                        <button type="button" class="token-dialog__link" @click="store.disconnectWallet()">Disconnect</button>
                    </p>
                </section>

                <!-- 3. Simulated wallet confirmation prompt -->
                <section v-else-if="step === 'confirm'" class="token-dialog__step">
                    <div class="token-dialog__wallet-prompt" role="group" aria-label="Demo wallet transaction request">
                        <p class="token-dialog__prompt-title">Demo wallet · signature request</p>
                        <p class="token-dialog__text">Send <strong>{{ eth(store.totalCost) }}</strong> to
                            {{ mode === 'renewal' ? 'extend your token by' : 'mint a token valid for' }} {{ RENEWAL_DAYS }} days?</p>
                        <div class="token-dialog__prompt-actions">
                            <button type="button" class="token-dialog__secondary" @click="store.rejectTransaction()">Reject</button>
                            <button type="button" class="token-dialog__primary" data-autofocus
                                @click="store.confirmTransaction()">Confirm</button>
                        </div>
                    </div>
                </section>

                <!-- 4. Pending -->
                <section v-else-if="step === 'pending'" class="token-dialog__step token-dialog__step--center">
                    <span class="token-dialog__spinner" aria-hidden="true"></span>
                    <p class="token-dialog__text" data-autofocus tabindex="-1">Waiting for confirmation…</p>
                    <p class="token-dialog__hint">You can close this window while the transaction is processing.</p>
                </section>

                <!-- 5. Success -->
                <section v-else-if="step === 'success' && token && lastReceipt" class="token-dialog__step">
                    <p class="token-dialog__success" data-autofocus tabindex="-1">
                        Token #{{ token.id }} is active. {{ formatDays(store.daysLeft) }} remaining.
                    </p>
                    <dl class="token-dialog__summary">
                        <div>
                            <dt>Expires</dt>
                            <dd>{{ formatDate(token.expiresAt) }}</dd>
                        </div>
                        <div>
                            <dt>Unix timestamp</dt>
                            <dd>
                                <code>{{ token.expiresAt }}</code>
                                <button type="button" class="token-dialog__link"
                                    aria-label="Copy expiration timestamp" @click="copyExpiration">Copy</button>
                            </dd>
                        </div>
                        <div>
                            <dt>Transaction</dt>
                            <dd>
                                <code>{{ shortAddress(lastReceipt.txHash) }}</code>
                                <button type="button" class="token-dialog__link"
                                    aria-label="Copy transaction hash" @click="copyTxHash">Copy</button>
                            </dd>
                        </div>
                    </dl>
                    <p class="token-dialog__hint">Copy the Unix timestamp to check when your token expires.</p>
                    <div class="token-dialog__actions">
                        <BtnRed text="Done" @click="store.closeDialog()" />
                    </div>
                </section>

                <!-- 6. Error -->
                <section v-else-if="step === 'error'" class="token-dialog__step">
                    <p class="token-dialog__error" role="alert">{{ error?.message ?? 'Something went wrong.' }}</p>
                    <div class="token-dialog__actions">
                        <BtnRed v-if="error?.code === 'INSUFFICIENT_FUNDS'" text="Top up demo wallet" data-autofocus
                            @click="store.topUpWallet()" />
                        <BtnRed v-else-if="error?.code === 'NO_TOKEN'" text="Buy a token" data-autofocus
                            @click="store.switchMode('purchase')" />
                        <BtnRed v-else-if="error?.code === 'ALREADY_OWNED'" text="Renew instead" data-autofocus
                            @click="store.switchMode('renewal')" />
                        <BtnRed v-else text="Try again" data-autofocus @click="store.retry()" />
                    </div>
                </section>
            </div>
        </div>
    </dialog>
</template>

<style lang="scss" scoped>
.token-dialog {
    width: min(56rem, calc(100vw - 32px));
    max-height: calc(100vh - 32px);
    margin: auto;
    padding: 0;
    color: var(--color-white);
    background: transparent;
    border: none;
    overflow: visible;

    &::backdrop {
        background: rgba(0, 0, 0, .78);
        backdrop-filter: blur(4px);
    }

    &[open] {
        animation: dialog-in .3s ease-out;
    }

    &__panel {
        display: flex;
        flex-direction: column;
        gap: 2rem;
        max-height: calc(100vh - 32px);
        overflow-y: auto;
        padding: 3rem;
        background: linear-gradient(180deg, #141414 0%, #050505 100%);
        border: 1px solid rgba(255, 0, 81, .45);
        border-radius: 1.5rem;
        box-shadow: 0 0 6rem rgba(255, 0, 81, .18);

        @media only screen and (max-width: 850px) {
            gap: 18px;
            padding: 20px;
            border-radius: 12px;
        }
    }

    &__header {
        display: flex;
        align-items: center;
        gap: 1.6rem;

        @media only screen and (max-width: 850px) {
            gap: 12px;
        }
    }

    &__token {
        width: 5.5rem;
        height: 5.5rem;
        border-radius: 1rem;

        @media only screen and (max-width: 850px) {
            width: 48px;
            height: 48px;
            border-radius: 8px;
        }
    }

    &__badge {
        display: inline-block;
        margin-bottom: .6rem;
        padding: .3rem .8rem;
        font-size: 1rem;
        font-weight: 600;
        letter-spacing: .08em;
        text-transform: uppercase;
        color: var(--color-red);
        border: 1px solid var(--color-red);
        border-radius: 99px;

        @media only screen and (max-width: 850px) {
            font-size: 10px;
            padding: 2px 8px;
        }
    }

    &__title {
        font-family: BasementGrotesque;
        font-weight: 800;
        font-size: 2.75rem;
        line-height: 1.1;
        letter-spacing: -0.04em;

        @media only screen and (max-width: 850px) {
            font-size: 20px;
        }
    }

    &__close {
        @include flex-center;
        flex-shrink: 0;
        width: 3.4rem;
        height: 3.4rem;
        margin-left: auto;
        align-self: flex-start;
        color: #9A9A9A;
        border-radius: 50%;
        transition: color .3s, background-color .3s;

        &:hover,
        &:focus-visible {
            color: var(--color-white);
            background-color: rgba(255, 255, 255, .08);
        }

        @media only screen and (max-width: 850px) {
            width: 36px;
            height: 36px;
        }
    }

    &__disclaimer {
        padding: 1.2rem 1.4rem;
        font-size: 1.25rem;
        line-height: 1.45;
        color: #C9CDD2;
        background-color: rgba(255, 0, 81, .08);
        border-left: .3rem solid var(--color-red);
        border-radius: .6rem;

        @media only screen and (max-width: 850px) {
            padding: 10px 12px;
            font-size: 12.5px;
            border-left-width: 3px;
        }
    }

    &__step {
        display: flex;
        flex-direction: column;
        gap: 2rem;

        &--center {
            align-items: center;
            text-align: center;
            padding: 2rem 0;
        }

        @media only screen and (max-width: 850px) {
            gap: 16px;
        }
    }

    &__text,
    &__empty,
    &__hint,
    &__wallet {
        font-size: 1.45rem;
        line-height: 1.45;

        @media only screen and (max-width: 850px) {
            font-size: 14px;
        }
    }

    &__hint,
    &__wallet {
        color: #C9CDD2;
    }

    &__summary {
        display: flex;
        flex-direction: column;
        border: 1px solid #262626;
        border-radius: 1rem;

        >div {
            display: flex;
            justify-content: space-between;
            gap: 1.6rem;
            padding: 1.1rem 1.5rem;
            font-size: 1.4rem;

            &+div {
                border-top: 1px solid #262626;
            }

            @media only screen and (max-width: 850px) {
                padding: 10px 12px;
                font-size: 13.5px;
            }
        }

        dt {
            color: var(--color-muted);
        }

        dd {
            display: flex;
            align-items: center;
            gap: 1rem;
            text-align: right;
            font-weight: 600;
        }
    }

    &__total {
        font-family: BasementGrotesque;
        letter-spacing: -0.02em;

        dt {
            color: var(--color-white) !important;
        }

        dd {
            color: var(--color-red);
        }
    }

    code {
        font-family: Consolas, 'Courier New', monospace;
        font-size: .95em;
    }

    &__link {
        font-weight: 600;
        color: var(--color-red);
        text-decoration: underline;
        text-underline-offset: 2px;

        &:hover {
            opacity: .8;
        }
    }

    &__actions {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 1.6rem;
        margin-top: .5rem;
    }

    &__wallet-prompt {
        display: flex;
        flex-direction: column;
        gap: 1.6rem;
        padding: 2rem;
        background-color: #0E0E10;
        border: 1px solid #2D2D33;
        border-radius: 1rem;

        @media only screen and (max-width: 850px) {
            gap: 14px;
            padding: 16px;
        }
    }

    &__prompt-title {
        font-size: 1.1rem;
        font-weight: 600;
        letter-spacing: .08em;
        text-transform: uppercase;
        color: var(--color-muted);

        @media only screen and (max-width: 850px) {
            font-size: 11px;
        }
    }

    &__prompt-actions {
        display: flex;
        gap: 1.2rem;

        button {
            flex: 1;
            padding: 1.1rem 1.4rem;
            font-weight: 600;
            font-size: 1.4rem;
            border-radius: .8rem;
            transition: background-color .3s, color .3s, border-color .3s;

            @media only screen and (max-width: 850px) {
                padding: 11px 14px;
                font-size: 14px;
            }

            &:disabled {
                opacity: .6;
                cursor: progress;
            }
        }
    }

    &__secondary {
        border: 1px solid #3A3A40 !important;

        &:hover,
        &:focus-visible {
            border-color: var(--color-white) !important;
        }
    }

    &__primary {
        background-color: var(--color-red);

        &:hover,
        &:focus-visible {
            background-color: var(--color-white);
            color: var(--color-red);
        }
    }

    &__spinner {
        width: 5rem;
        height: 5rem;
        border: .45rem solid rgba(255, 0, 81, .2);
        border-top-color: var(--color-red);
        border-radius: 50%;
        animation: spin .9s linear infinite;

        @media only screen and (max-width: 850px) {
            width: 44px;
            height: 44px;
            border-width: 4px;
        }
    }

    &__success {
        font-family: BasementGrotesque;
        font-weight: 800;
        font-size: 2rem;
        letter-spacing: -0.03em;
        color: var(--color-success);

        @media only screen and (max-width: 850px) {
            font-size: 18px;
        }
    }

    &__error {
        padding: 1.4rem;
        font-size: 1.45rem;
        line-height: 1.45;
        color: #FFD1DC;
        background-color: rgba(255, 0, 81, .12);
        border: 1px solid rgba(255, 0, 81, .5);
        border-radius: 1rem;

        @media only screen and (max-width: 850px) {
            font-size: 14px;
            padding: 12px;
        }
    }

    [tabindex='-1']:focus {
        outline: none;
    }
}

@keyframes spin {
    to {
        transform: rotate(360deg);
    }
}

@keyframes dialog-in {
    from {
        opacity: 0;
        transform: translateY(2rem) scale(.98);
    }
}
</style>
