import { createPinia, setActivePinia } from 'pinia'
import { DEMO_LATENCY_MS } from '@/services/demoChain'
import { useNotificationsStore } from '@/stores/notifications'

/** In-memory replacement for window.localStorage (Node has none). */
export function createMemoryStorage(): Storage {
    const data = new Map<string, string>();
    const storage = {
        get length() {
            return data.size;
        },
        clear: () => data.clear(),
        getItem: (key: string) => data.get(key) ?? null,
        key: (index: number) => Array.from(data.keys())[index] ?? null,
        removeItem: (key: string) => {
            data.delete(key);
        },
        setItem: (key: string, value: string) => {
            data.set(key, String(value));
        },
    };
    return storage as Storage;
}

/** Storage that throws like a browser with blocked site data. */
export function createBlockedStorage(): Storage {
    const blocked = (): never => {
        throw new Error('SecurityError: access to storage is denied');
    };
    return { length: 0, clear: blocked, getItem: blocked, key: blocked, removeItem: blocked, setItem: blocked } as Storage;
}

/** Fresh storage, no artificial latency and a new Pinia instance for every test. */
export function setupDemo(storage: Storage = createMemoryStorage()): Storage {
    globalThis.localStorage = storage;
    DEMO_LATENCY_MS.connect = 0;
    DEMO_LATENCY_MS.purchase = 0;
    DEMO_LATENCY_MS.renewal = 0;
    setActivePinia(createPinia());
    return storage;
}

/** Clears the toast timers so no timer outlives a test. */
export function teardownDemo(): void {
    useNotificationsStore().clear();
}

export const DAY = 24 * 60 * 60;
