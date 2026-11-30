import { onBeforeUnmount, onMounted } from 'vue';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useBaseStore } from '@/stores';
import { jumpTo } from '@/utils/scroll';

// Lifecycle of a page's GSAP animations (landing and Mint Token pages).
//
// 1. Deferred cleanup. Vue runs a page's unmount hooks when its leave
//    transition *starts*, while the page is still fading out. Reverting GSAP
//    there would reset every animated element and remove the pin in the middle
//    of the fade, so the revert is queued instead and App.vue runs it from
//    <Transition @after-leave>, once the old page has left the DOM.
//
// 2. Responsive rebuild. The timelines bake viewport sizes into pixel values
//    when they are created, so ScrollTrigger.refresh() alone would keep stale
//    offsets. After a real viewport change the animations are rebuilt and the
//    scroll position is restored to the same point of the pinned scene. This
//    replaces the full page reload the original site used.

const pendingCleanups: Array<() => void> = [];

/** Called by App.vue when the outgoing page has finished its leave transition. */
export function runPageCleanups(): void {
    pendingCleanups.splice(0).forEach((cleanup) => cleanup());
}

interface ScrollAnchor {
    /** true while the scroll position is inside the pinned scene */
    inPin: boolean;
    /** progress inside the pinned scene, or inside the rest of the page */
    progress: number;
}

const RESIZE_DEBOUNCE_MS = 200;

const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));

const pinnedTrigger = (context: gsap.Context): ScrollTrigger | undefined =>
    (context.data as unknown[]).find((item): item is ScrollTrigger => item instanceof ScrollTrigger && !!item.pin);

const saveScrollAnchor = (context: gsap.Context): ScrollAnchor => {
    const y = window.scrollY;
    const pinned = pinnedTrigger(context);
    if (pinned && y <= pinned.end) {
        return { inPin: true, progress: clamp01((y - pinned.start) / (pinned.end - pinned.start || 1)) };
    }
    const from = pinned ? pinned.end : 0;
    const max = ScrollTrigger.maxScroll(window);
    return { inPin: false, progress: max > from ? clamp01((y - from) / (max - from)) : 0 };
};

const restoreScrollAnchor = (context: gsap.Context, anchor: ScrollAnchor): void => {
    // A trigger that drives a timeline only measures its start and end on the
    // next tick; refresh now so the new positions can be read.
    ScrollTrigger.refresh();
    const pinned = pinnedTrigger(context);
    let y: number;
    if (anchor.inPin && pinned) {
        y = pinned.start + anchor.progress * (pinned.end - pinned.start);
    } else {
        const from = pinned ? pinned.end : 0;
        y = from + anchor.progress * (ScrollTrigger.maxScroll(window) - from);
    }
    jumpTo(Math.round(y));
    // During a refresh ScrollTrigger renders scrubbed timelines at the current
    // scroll position directly, instead of scrubbing there from the start.
    ScrollTrigger.refresh();
};

/**
 * @param animate creates the page's scroll animations; called again after a
 *                resize. It may return a cleanup function (gsap.context runs it
 *                when the animations are reverted).
 * @param intro   one-off entrance tweens; they run once and are not rebuilt
 */
export function usePageAnimation(animate: () => (() => void) | void, intro?: () => void): void {
    const baseStore = useBaseStore();
    let context: gsap.Context | null = null;
    let introContext: gsap.Context | null = null;
    let width = 0;
    let height = 0;
    let resizeTimer = 0;

    const build = (): void => {
        width = window.innerWidth;
        height = window.innerHeight;
        context = gsap.context(animate);
    };

    const rebuild = (): void => {
        if (!context) return;
        const anchor = saveScrollAnchor(context);
        context.revert();
        build();
        restoreScrollAnchor(context, anchor);
    };

    const onResize = (): void => {
        window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(() => {
            const widthChanged = window.innerWidth !== width;
            // On touch devices the height changes whenever the browser's address
            // bar shows or hides; that must not restart the animations.
            const heightChanged = window.innerHeight !== height && !baseStore.isTouchDevice();
            if (widthChanged || heightChanged) rebuild();
        }, RESIZE_DEBOUNCE_MS);
    };

    onMounted(() => {
        build();
        if (intro) introContext = gsap.context(intro);
        window.addEventListener('resize', onResize);
        // Text measurements change once the web fonts arrive.
        if (document.fonts && document.fonts.status !== 'loaded') {
            document.fonts.ready.then(rebuild).catch(() => undefined);
        }
    });

    onBeforeUnmount(() => {
        window.removeEventListener('resize', onResize);
        window.clearTimeout(resizeTimer);
        const leaving = [context, introContext];
        context = introContext = null;
        pendingCleanups.push(() => leaving.forEach((ctx) => ctx?.revert()));
    });
}
