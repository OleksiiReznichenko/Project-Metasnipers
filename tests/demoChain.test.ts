import { afterEach, beforeEach, describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
    connectDemoWallet,
    daysLeft,
    DemoChainError,
    isTokenActive,
    nowSeconds,
    purchaseToken,
    renewToken,
    totalCostEth,
} from '@/services/demoChain'
import type { DemoReceipt, DemoToken, DemoWallet } from '@/services/demoChain'
import { emptyDemoState, parseDemoState, STORAGE_KEY, loadDemoState, saveDemoState } from '@/services/demoStorage'
import type { DemoState } from '@/services/demoStorage'
import { createBlockedStorage, DAY, setupDemo, teardownDemo } from './helpers'

const ADDRESS = `0x${'ab'.repeat(20)}`;
const TX_HASH = `0x${'cd'.repeat(32)}`;
const T0 = 1700000000; // 14 November 2023

const wallet = (balanceEth = 0.5): DemoWallet => ({ address: ADDRESS, balanceEth });
const token = (overrides: Partial<DemoToken> = {}): DemoToken => ({ id: 4242, mintedAt: T0, expiresAt: T0 + 30 * DAY, ...overrides });

const rejectsWith = (promise: Promise<unknown>, code: string) =>
    assert.rejects(promise, (e: unknown) => e instanceof DemoChainError && e.code === code);

describe('demo chain service', () => {
    beforeEach(() => setupDemo());
    afterEach(teardownDemo);

    it('charges the token price plus the network fee', () => {
        assert.equal(totalCostEth(), 0.0901);
    });

    it('creates a fresh, well-formed demo wallet on every connection', async () => {
        const a = await connectDemoWallet();
        const b = await connectDemoWallet();
        assert.match(a.address, /^0x[0-9a-f]{40}$/);
        assert.equal(a.balanceEth, 0.5);
        assert.notEqual(a.address, b.address);
    });

    it('mints a 30-day token and reports the balance after payment', async () => {
        const receipt = await purchaseToken(wallet(), null);
        assert.equal(receipt.kind, 'purchase');
        assert.equal(receipt.from, ADDRESS);
        assert.equal(receipt.costEth, 0.0901);
        assert.equal(receipt.balanceAfterEth, 0.4099);
        assert.equal(receipt.token.expiresAt - receipt.token.mintedAt, 30 * DAY);
        assert.match(receipt.txHash, /^0x[0-9a-f]{64}$/);
    });

    it('keeps balances exact over repeated payments', async () => {
        let current = wallet();
        let held = (await purchaseToken(current, null)).token;
        current = { ...current, balanceEth: 0.4099 };
        for (let i = 0; i < 4; i++) {
            const receipt = await renewToken(current, held);
            current = { ...current, balanceEth: receipt.balanceAfterEth };
            held = receipt.token;
        }
        // 0.5 - 5 × 0.0901 — plain floating point arithmetic would give 0.04949999…
        assert.equal(current.balanceEth, 0.0495);
        await rejectsWith(renewToken(current, held), 'INSUFFICIENT_FUNDS');
    });

    it('refuses a purchase the wallet cannot afford', async () => {
        await rejectsWith(purchaseToken(wallet(0.09), null), 'INSUFFICIENT_FUNDS');
    });

    it('refuses to sell a second token to a wallet that already holds one', async () => {
        await rejectsWith(purchaseToken(wallet(), token()), 'ALREADY_OWNED');
        await rejectsWith(purchaseToken(wallet(), token({ expiresAt: T0 + 1 })), 'ALREADY_OWNED');
    });

    it('extends an active token by 30 days from its current expiry', async () => {
        const active = token({ mintedAt: nowSeconds() - DAY, expiresAt: nowSeconds() + 10 * DAY });
        const receipt = await renewToken(wallet(), active);
        assert.equal(receipt.kind, 'renewal');
        assert.equal(receipt.token.id, active.id);
        assert.equal(receipt.token.expiresAt, active.expiresAt + 30 * DAY);
        assert.equal(receipt.balanceAfterEth, 0.4099);
    });

    it('resumes an expired token from now instead of from its old expiry', async () => {
        const expired = token({ mintedAt: nowSeconds() - 40 * DAY, expiresAt: nowSeconds() - 10 * DAY });
        const before = nowSeconds();
        const receipt = await renewToken(wallet(), expired);
        assert.ok(receipt.token.expiresAt >= before + 30 * DAY);
        assert.ok(receipt.token.expiresAt <= nowSeconds() + 30 * DAY);
    });

    it('refuses to renew without a token, and renewals the wallet cannot afford', async () => {
        await rejectsWith(renewToken(wallet(), null), 'NO_TOKEN');
        await rejectsWith(renewToken(wallet(0.05), token()), 'INSUFFICIENT_FUNDS');
    });

    it('counts remaining days up to the exact expiry second', () => {
        const t = token();
        assert.equal(daysLeft(t, T0), 30);
        assert.equal(daysLeft(t, t.expiresAt - DAY - 1), 2);
        assert.equal(daysLeft(t, t.expiresAt - 1), 1);
        assert.equal(daysLeft(t, t.expiresAt), 0);
        assert.equal(daysLeft(t, t.expiresAt + 5 * DAY), 0);
        assert.equal(daysLeft(null, T0), 0);
        assert.equal(isTokenActive(t, t.expiresAt - 1), true);
        assert.equal(isTokenActive(t, t.expiresAt), false);
        assert.equal(isTokenActive(null, T0), false);
    });
});

describe('demo state persistence', () => {
    beforeEach(() => setupDemo());
    afterEach(teardownDemo);

    const receipt: DemoReceipt = { kind: 'purchase', txHash: TX_HASH, from: ADDRESS, costEth: 0.0901, balanceAfterEth: 0.4099, token: token() };
    const valid: DemoState = { wallet: wallet(0.4099), token: token(), lastReceipt: receipt };
    const raw = (value: unknown): string => JSON.stringify(value);

    it('restores a valid saved state', () => {
        assert.deepEqual(parseDemoState(raw(valid)), valid);
    });

    it('round-trips through localStorage and clears it when the wallet is gone', () => {
        saveDemoState({ wallet: wallet(0.4099), token: token(), lastReceipt: null });
        assert.deepEqual(loadDemoState(), { wallet: wallet(0.4099), token: token(), lastReceipt: null });
        saveDemoState(emptyDemoState());
        assert.equal(localStorage.getItem(STORAGE_KEY), null);
    });

    it('ignores missing, malformed or non-object data', () => {
        for (const value of [null, '', '{not json', '[]', '42', '"text"', 'null', raw({})]) {
            assert.deepEqual(parseDemoState(value), emptyDemoState(), String(value));
        }
    });

    it('rejects invalid wallets — and with them the token and receipt', () => {
        const wallets: unknown[] = [
            { address: '0x123', balanceEth: 0.5 },
            { address: ADDRESS.slice(0, -1) + 'z', balanceEth: 0.5 },
            { address: ADDRESS },
            { address: ADDRESS, balanceEth: '0.5' },
            { address: ADDRESS, balanceEth: -0.1 },
            { address: ADDRESS, balanceEth: 1000 },
            { balanceEth: 0.5 },
        ];
        for (const invalid of wallets) {
            assert.deepEqual(parseDemoState(raw({ ...valid, wallet: invalid })), emptyDemoState(), raw(invalid));
        }
    });

    it('rejects non-finite balances', () => {
        // JSON has no Infinity, but an out-of-range number parses to it
        const tampered = raw(valid).replace('"balanceEth":0.4099', '"balanceEth":1e309');
        assert.equal(JSON.parse(tampered).wallet.balanceEth, Infinity);
        assert.deepEqual(parseDemoState(tampered), emptyDemoState());
    });

    it('drops tokens with invalid ids or timestamps but keeps the wallet', () => {
        const tokens: unknown[] = [
            { ...token(), id: 0 },
            { ...token(), id: 1.5 },
            { ...token(), id: '4242' },
            { id: 4242, mintedAt: T0 },
            { ...token(), expiresAt: T0 },
            { ...token(), expiresAt: T0 - DAY },
            { ...token(), mintedAt: T0 * 1000, expiresAt: (T0 + 30 * DAY) * 1000 },
            { ...token(), mintedAt: 1000, expiresAt: 2000 },
            { ...token(), expiresAt: T0 + 0.5 },
        ];
        for (const invalid of tokens) {
            const state = parseDemoState(raw({ ...valid, token: invalid }));
            assert.deepEqual(state.wallet, valid.wallet, raw(invalid));
            assert.equal(state.token, null, raw(invalid));
            assert.equal(state.lastReceipt, null, raw(invalid));
        }
    });

    it('keeps a receipt only together with the token and wallet it belongs to', () => {
        assert.equal(parseDemoState(raw({ ...valid, lastReceipt: { ...receipt, token: token({ id: 7 }) } })).lastReceipt, null);
        assert.equal(parseDemoState(raw({ ...valid, lastReceipt: { ...receipt, from: `0x${'ef'.repeat(20)}` } })).lastReceipt, null);
        assert.equal(parseDemoState(raw({ ...valid, lastReceipt: { ...receipt, kind: 'refund' } })).lastReceipt, null);
        assert.equal(parseDemoState(raw({ ...valid, lastReceipt: { ...receipt, txHash: '0x12' } })).lastReceipt, null);
        assert.deepEqual(parseDemoState(raw({ ...valid, lastReceipt: receipt })).lastReceipt, receipt);
    });

    it('keeps working when the browser blocks storage', () => {
        setupDemo(createBlockedStorage());
        assert.deepEqual(loadDemoState(), emptyDemoState());
        assert.doesNotThrow(() => saveDemoState(valid));
    });
});
