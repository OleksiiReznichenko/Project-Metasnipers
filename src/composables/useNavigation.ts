import { nextTick } from 'vue'
import { useBaseStore } from '@/stores'
import { useNotificationsStore } from '@/stores/notifications'
import { prefersReducedMotion } from '@/utils/media'

// Navigation items shared by the desktop header, the mobile menu and the footer.
//
// "NFT Rarity" and "Feed" were parts of the original MetaSniper product, not of
// this website, so they explain that instead of leading nowhere. "Contacts"
// scrolls to the contact buttons in the footer.

export interface NavItem {
    label: string;
    to?: string;
    action?: 'contacts' | 'unavailable';
}

export const headerLinks: NavItem[] = [
    { label: 'Home', to: '/' },
    { label: 'Contacts', action: 'contacts' },
    { label: 'NFT Rarity', action: 'unavailable' },
    { label: 'Feed', action: 'unavailable' },
];

export const footerLinksLeft: NavItem[] = [
    { label: 'Home', to: '/' },
    { label: 'NFT Rarity', action: 'unavailable' },
];

export const footerLinksRight: NavItem[] = [
    { label: 'FAQ', to: '/faq' },
    { label: 'Terms of Service', to: '/termsOfService' },
];

export function useNavigation() {
    const baseStore = useBaseStore();
    const notifications = useNotificationsStore();

    const scrollToContacts = (): void => {
        const target = document.getElementById('contacts');
        if (!target) return;
        target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
        target.focus({ preventScroll: true });
    };

    const runAction = async (item: NavItem): Promise<void> => {
        baseStore.closeMobileNavMenu();
        if (item.action === 'contacts') {
            // the mobile menu releases its scroll lock in a watcher: wait for it
            await nextTick();
            scrollToContacts();
        } else if (item.action === 'unavailable') {
            notifications.notifyUnavailable(item.label);
        }
    };

    return { runAction };
}
