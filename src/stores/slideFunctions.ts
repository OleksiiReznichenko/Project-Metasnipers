import { defineStore } from 'pinia'

export const useSlideFunctionsStore = defineStore({
    id: 'slideFunctionsStore',

    actions: {
        /////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
        // SLIDE UP FUNCTION
        slideUp(target: HTMLElement, parent: HTMLElement, duration: number) {
            target.style.transitionProperty = 'height, margin, padding';
            target.style.transitionDuration = duration + 'ms';
            target.style.boxSizing = 'border-box';
            target.style.height = target.offsetHeight + 'px';
            parent.style.overflow = 'hidden';
            parent.style.transitionProperty = 'height, margin, padding';
            parent.style.transitionDuration = duration + 'ms';
            parent.style.boxSizing = 'border-box';
            parent.style.height = parent.offsetHeight + 'px';
            parent.style.height = parent.offsetHeight - target.offsetHeight + 'px';
            target.style.overflow = 'hidden';
            target.style.height = '0';
            target.style.paddingTop = '0';
            target.style.paddingBottom = '0';
            target.style.marginTop = '0';
            target.style.marginBottom = '0';

            window.setTimeout(() => {
                target.style.display = 'none';
                parent.style.removeProperty('height');
                target.style.removeProperty('height');
                target.style.removeProperty('padding-top');
                target.style.removeProperty('padding-bottom');
                target.style.removeProperty('margin-top');
                target.style.removeProperty('margin-bottom');
                target.style.removeProperty('overflow');
                parent.style.removeProperty('overflow');
                target.style.removeProperty('transition-duration');
                target.style.removeProperty('transition-property');
                parent.style.removeProperty('transition-duration');
                parent.style.removeProperty('transition-property');
            }, duration);
        },

        /////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
        // SLIDE DOWN FUNCTION
        slideDown(target: HTMLElement, parent: HTMLElement, duration: number) {
            target.style.removeProperty('display');
            let display = window.getComputedStyle(target).display;
            let parentHeight = parent.offsetHeight;
            parent.style.height = parentHeight + 'px';
            if (display === 'none') display = 'block';
            target.style.display = display;
            let height = target.offsetHeight;
            target.style.overflow = 'hidden';
            target.style.height = '0';
            target.style.paddingTop = '0';
            target.style.paddingBottom = '0';
            target.style.marginTop = '0';
            target.style.marginBottom = '0';
            target.style.boxSizing = 'border-box';
            target.style.transitionProperty = "height, margin, padding";
            target.style.transitionDuration = duration + 'ms';
            parent.style.overflow = 'hidden';
            parent.style.transitionProperty = 'height, margin, padding';
            parent.style.transitionDuration = duration + 'ms';
            parent.style.boxSizing = 'border-box';
            parent.style.height = parentHeight + height + 'px';
            target.style.height = height + 'px';
            target.style.removeProperty('padding-top');
            target.style.removeProperty('padding-bottom');
            target.style.removeProperty('margin-top');
            target.style.removeProperty('margin-bottom');

            window.setTimeout(() => {
                target.style.removeProperty('height');
                target.style.removeProperty('overflow');
                target.style.removeProperty('transition-duration');
                target.style.removeProperty('transition-property');
                parent.style.removeProperty('height');
                parent.style.removeProperty('overflow');
                parent.style.removeProperty('transition-duration');
                parent.style.removeProperty('transition-property');
            }, duration);
        },
    }
})
