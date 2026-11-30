import { DEMO_WALLET_BALANCE_ETH } from './demoChain'
import type { DemoReceipt, DemoToken, DemoWallet } from './demoChain'

// Persistence of the simulated wallet and token in localStorage, so the demo
// survives a page refresh. Only fake, randomly generated values are stored.

export const STORAGE_KEY = 'metasnipers-demo-token-v1';

export interface DemoState {
    wallet: DemoWallet | null;
    token: DemoToken | null;
    lastReceipt: DemoReceipt | null;
}

export const emptyDemoState = (): DemoState => ({ wallet: null, token: null, lastReceipt: null });

type JsonObject = Record<string, unknown>;

// 2020-01-01 … 2100-01-01 — anything outside this range is corrupted data
const MIN_TIMESTAMP = 1577836800;
const MAX_TIMESTAMP = 4102444800;

const isObject = (value: unknown): value is JsonObject =>
    typeof value === 'object' && value !== null && !Array.isArray(value);

const isHex = (value: unknown, length: number): value is string =>
    typeof value === 'string' && value.length === length + 2 && /^0x[0-9a-f]+$/i.test(value);

// A demo wallet never holds more than its starting balance (top-ups reset to it).
const isAmount = (value: unknown): value is number =>
    typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= DEMO_WALLET_BALANCE_ETH;

const isTimestamp = (value: unknown): value is number =>
    typeof value === 'number' && Number.isInteger(value) && value >= MIN_TIMESTAMP && value < MAX_TIMESTAMP;

const parseWallet = (value: unknown): DemoWallet | null => {
    if (!isObject(value)) return null;
    const { address, balanceEth } = value;
    return isHex(address, 40) && isAmount(balanceEth) ? { address, balanceEth } : null;
};

const parseToken = (value: unknown): DemoToken | null => {
    if (!isObject(value)) return null;
    const { id, mintedAt, expiresAt } = value;
    if (typeof id !== 'number' || !Number.isInteger(id) || id <= 0) return null;
    if (!isTimestamp(mintedAt) || !isTimestamp(expiresAt) || expiresAt <= mintedAt) return null;
    return { id, mintedAt, expiresAt };
};

const parseReceipt = (value: unknown): DemoReceipt | null => {
    if (!isObject(value)) return null;
    const token = parseToken(value.token);
    const { kind, txHash, from, costEth, balanceAfterEth } = value;
    if (!token || (kind !== 'purchase' && kind !== 'renewal')) return null;
    if (!isHex(txHash, 64) || !isHex(from, 40) || !isAmount(costEth) || !isAmount(balanceAfterEth)) return null;
    return { kind, txHash, from, costEth, balanceAfterEth, token };
};

/**
 * Restores the demo state from its JSON form. Malformed or tampered values are
 * dropped instead of trusted; a token and a receipt are only kept together with
 * the wallet they belong to.
 */
export function parseDemoState(raw: string | null): DemoState {
    if (!raw) return emptyDemoState();
    let data: unknown;
    try {
        data = JSON.parse(raw);
    } catch {
        return emptyDemoState();
    }
    if (!isObject(data)) return emptyDemoState();

    const wallet = parseWallet(data.wallet);
    if (!wallet) return emptyDemoState();
    const token = parseToken(data.token);
    const receipt = parseReceipt(data.lastReceipt);
    const lastReceipt = token && receipt && receipt.token.id === token.id && receipt.from === wallet.address ? receipt : null;
    return { wallet, token, lastReceipt };
}

// localStorage can be missing or throw (private browsing, blocked site data):
// the demo then simply works without persistence.
const getStorage = (): Storage | null => {
    try {
        return typeof localStorage === 'undefined' ? null : localStorage;
    } catch {
        return null;
    }
};

export function loadDemoState(): DemoState {
    try {
        return parseDemoState(getStorage()?.getItem(STORAGE_KEY) ?? null);
    } catch {
        return emptyDemoState();
    }
}

export function saveDemoState(state: DemoState): void {
    try {
        const storage = getStorage();
        if (!storage) return;
        if (state.wallet) {
            storage.setItem(STORAGE_KEY, JSON.stringify({
                wallet: state.wallet,
                token: state.token,
                lastReceipt: state.lastReceipt,
            }));
        } else {
            storage.removeItem(STORAGE_KEY);
        }
    } catch {
        // storage full or blocked: keep the in-memory state only
    }
}
