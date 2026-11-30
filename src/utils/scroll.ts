// Page scroll helpers shared by the overlays and the route transitions.

// The preloader, the mobile menu and the token dialog can all lock page
// scrolling. Each holds its own lock, so closing one overlay never unlocks
// the page while another one still needs it.
const lockOwners = new Set<string>();

const applyScrollLock = (): void => {
    document.documentElement.classList.toggle('scroll-locked', lockOwners.size > 0);
};

export const lockScroll = (owner: string): void => {
    lockOwners.add(owner);
    applyScrollLock();
};

export const unlockScroll = (owner: string): void => {
    lockOwners.delete(owner);
    applyScrollLock();
};

/**
 * Scrolls without animation. The landing page sets `scroll-behavior: smooth` on
 * <html>, which would otherwise turn programmatic jumps into visible scrolling.
 */
export const jumpTo = (top: number): void => {
    const root = document.documentElement;
    const previous = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    window.scrollTo(0, top);
    root.style.scrollBehavior = previous;
};
