import { defineStore } from 'pinia'

// Toast notifications for the simulated demo features.

export type NotificationType = 'info' | 'success' | 'error';

export interface AppNotification {
    id: number;
    type: NotificationType;
    title: string;
    text?: string;
}

interface State {
    items: AppNotification[];
}

const MAX_VISIBLE = 3;

let nextId = 1;
const timers = new Map<number, ReturnType<typeof setTimeout>>();

export const useNotificationsStore = defineStore({
    id: 'notificationsStore',

    state: (): State => ({
        items: [],
    }),

    actions: {
        notify(type: NotificationType, title: string, text?: string, timeout = 4500): number {
            const id = nextId++;
            this.items.push({ id, type, title, text });
            // keep the stack short
            if (this.items.length > MAX_VISIBLE) this.dismiss(this.items[0].id);
            timers.set(id, setTimeout(() => this.dismiss(id), timeout));
            return id;
        },
        dismiss(id: number): void {
            clearTimeout(timers.get(id));
            timers.delete(id);
            this.items = this.items.filter((item) => item.id !== id);
        },
        clear(): void {
            timers.forEach((timer) => clearTimeout(timer));
            timers.clear();
            this.items = [];
        },
        // Links to services of the original product (Discord, the NFT rarity
        // tool, the feed…) are not part of this portfolio demo.
        notifyUnavailable(feature: string): void {
            this.notify('info', `${feature} isn't available in this demo`,
                'It was part of the original MetaSniper app.');
        },
    },
});
