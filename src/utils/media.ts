// Shared media queries. The 850px breakpoint must match the SCSS
// `@media (max-width: 850px)` rules exactly, so JavaScript and CSS always agree
// on which layout (desktop or mobile) is active.

export const MOBILE_LAYOUT_QUERY = '(max-width: 850px)';

export const isMobileLayout = (): boolean => window.matchMedia(MOBILE_LAYOUT_QUERY).matches;

export const prefersReducedMotion = (): boolean =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
