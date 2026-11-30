/**
 * Simulated "blockchain" service for the portfolio demo.
 *
 * The original MetaSniper product sold access passes (NFT tokens with an
 * expiration timestamp) on OpenSea. This demo does NOT talk to any wallet,
 * marketplace or chain: every call below resolves locally after an artificial
 * delay so the UI can show realistic loading, success and error states.
 * No keys, seed phrases or payments are ever requested.
 *
 * The functions are pure with respect to their inputs: they validate a
 * wallet/token snapshot and return a receipt describing the result. The
 * store applies a receipt in one step, so a failed call never changes state.
 */

export const TOKEN_PRICE_ETH = 0.088;
export const NETWORK_FEE_ETH = 0.0021;
export const RENEWAL_DAYS = 30;
export const DEMO_WALLET_BALANCE_ETH = 0.5;
export const DAY_SECONDS = 24 * 60 * 60;

/** Artificial latency in milliseconds (the unit tests set these to 0). */
export const DEMO_LATENCY_MS = {
    connect: 900,
    purchase: 1800,
    renewal: 1600,
};

export interface DemoWallet {
    address: string;
    balanceEth: number;
}

export interface DemoToken {
    id: number;
    /** Unix timestamps in seconds — the format the original FAQ refers to. */
    mintedAt: number;
    expiresAt: number;
}

export type DemoTransactionKind = 'purchase' | 'renewal';

export interface DemoReceipt {
    kind: DemoTransactionKind;
    txHash: string;
    /** Address of the wallet that paid. */
    from: string;
    costEth: number;
    balanceAfterEth: number;
    token: DemoToken;
}

export type DemoChainErrorCode = 'INSUFFICIENT_FUNDS' | 'USER_REJECTED' | 'NO_TOKEN' | 'ALREADY_OWNED';

export class DemoChainError extends Error {
    readonly code: DemoChainErrorCode;

    constructor(code: DemoChainErrorCode, message: string) {
        super(message);
        this.name = 'DemoChainError';
        this.code = code;
    }
}

// Amounts are calculated in whole units of 0.0001 ETH so repeated purchases
// can't accumulate floating point errors (0.5 - 0.0901 is exactly 0.4099).
const UNITS_PER_ETH = 10000;
const toUnits = (eth: number): number => Math.round(eth * UNITS_PER_ETH);
const fromUnits = (units: number): number => units / UNITS_PER_ETH;

const wait = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

const randomHex = (length: number): string => {
    const bytes = new Uint8Array(Math.ceil(length / 2));
    crypto.getRandomValues(bytes);
    let hex = '';
    for (let i = 0; i < bytes.length; i++) hex += (bytes[i] < 16 ? '0' : '') + bytes[i].toString(16);
    return hex.slice(0, length);
};

export const nowSeconds = (): number => Math.floor(Date.now() / 1000);

export const totalCostEth = (): number => fromUnits(toUnits(TOKEN_PRICE_ETH) + toUnits(NETWORK_FEE_ETH));

export const daysLeft = (token: DemoToken | null, at: number = nowSeconds()): number =>
    token ? Math.max(0, Math.ceil((token.expiresAt - at) / DAY_SECONDS)) : 0;

export const isTokenActive = (token: DemoToken | null, at: number = nowSeconds()): boolean =>
    token !== null && token.expiresAt > at;

export const shortAddress = (address: string): string => `${address.slice(0, 6)}…${address.slice(-4)}`;

/** Creates a throwaway, clearly fake wallet. Nothing is connected anywhere. */
export async function connectDemoWallet(): Promise<DemoWallet> {
    await wait(DEMO_LATENCY_MS.connect);
    return { address: `0x${randomHex(40)}`, balanceEth: DEMO_WALLET_BALANCE_ETH };
}

const noTokenError = (): DemoChainError =>
    new DemoChainError('NO_TOKEN', "This wallet doesn't have a token to renew yet.");

/**
 * Throws the error the simulated chain would return for this transaction.
 * Also used by the store to validate a request before showing the wallet prompt.
 */
export function checkTransaction(kind: DemoTransactionKind, wallet: DemoWallet, token: DemoToken | null): void {
    if (kind === 'purchase' && token) {
        throw new DemoChainError('ALREADY_OWNED', `This wallet already has token #${token.id}. Renew it to add more time.`);
    }
    if (kind === 'renewal' && !token) throw noTokenError();
    if (toUnits(wallet.balanceEth) < toUnits(totalCostEth())) {
        throw new DemoChainError(
            'INSUFFICIENT_FUNDS',
            `The demo wallet has ${wallet.balanceEth.toFixed(4)} ETH, but you need ${totalCostEth()} ETH.`,
        );
    }
}

const receipt = (kind: DemoTransactionKind, wallet: DemoWallet, token: DemoToken): DemoReceipt => ({
    kind,
    txHash: `0x${randomHex(64)}`,
    from: wallet.address,
    costEth: totalCostEth(),
    balanceAfterEth: fromUnits(toUnits(wallet.balanceEth) - toUnits(totalCostEth())),
    token,
});

/**
 * Simulates buying a 30-day access token. A demo wallet holds one token at a
 * time: if it already has one (active or expired), it has to be renewed.
 */
export async function purchaseToken(wallet: DemoWallet, current: DemoToken | null): Promise<DemoReceipt> {
    checkTransaction('purchase', wallet, current);
    await wait(DEMO_LATENCY_MS.purchase);
    const mintedAt = nowSeconds();
    return receipt('purchase', wallet, {
        id: 1000 + Math.floor(Math.random() * 8000),
        mintedAt,
        expiresAt: mintedAt + RENEWAL_DAYS * DAY_SECONDS,
    });
}

/**
 * Simulates paying a renewal. As described in the original FAQ, a renewal
 * always adds 30 days, counted from the later of "now" and the current
 * expiry, so an expired ("paused") token simply resumes.
 */
export async function renewToken(wallet: DemoWallet, token: DemoToken | null): Promise<DemoReceipt> {
    if (!token) throw noTokenError();
    checkTransaction('renewal', wallet, token);
    await wait(DEMO_LATENCY_MS.renewal);
    const base = Math.max(token.expiresAt, nowSeconds());
    return receipt('renewal', wallet, { ...token, expiresAt: base + RENEWAL_DAYS * DAY_SECONDS });
}
