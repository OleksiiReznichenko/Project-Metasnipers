<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { storeToRefs } from 'pinia';
import { gsap, Power1 } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useBaseStore } from '@/stores/index';
import LandingHeader from '@/components/Singular/Landing/Header.vue';
import BulletsBlock from '@/components/Singular/Landing/BulletsBlock.vue';
import SectionBenefits from '@/components/Singular/Landing/SectionBenefits.vue';
import AppFooter from '@/components/Singular/App/Footer.vue';
import SectionLast from '@/components/Singular/Landing/SectionLast.vue';
import { usePageAnimation } from '@/composables/usePageAnimation';
import { isMobileLayout, prefersReducedMotion } from '@/utils/media';

const baseStore = useBaseStore();
const { preloaderVisible } = storeToRefs(baseStore);

const html = ref<null | HTMLElement>(null);

// AFTER LOAD ANIMATIONS - FILLING OF BULLET LINES
// The delay waits for the preloader. Coming back from another page there is
// no preloader, so the lines start sooner.
const afterLoad = (): void => {
    const delay = preloaderVisible.value ? 2.3 : 1.6;
    gsap.from('.header .bullet-left', { duration: 2, delay, height: 0 })
    gsap.from('.header .bullet-center', { duration: 2, delay, width: 0 })
    gsap.from('.header .bullet-right', { duration: 2, delay, height: 0 })
};

const initAnimation = (): (() => void) => {

    let windowWidth = window.innerWidth;
    let windowHeight = window.innerHeight;

    ///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
    // CSS UNITS IN PIXELS
    const baseFontSizeString = getComputedStyle(document.querySelector('html')!).fontSize;
    const baseFontSize = +baseFontSizeString.substring(0, baseFontSizeString.length - 2);
    let vw = windowWidth / 100;
    let vwRestricted = windowWidth / 100;
    let vh = windowHeight / 100;

    if (windowWidth > 1950) {
        vwRestricted = 1920 / 100;
    }

    ///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
    // TIMELINE END
    let scrollTimelineEnd = 'top -520%';

    if (navigator.userAgent.match(/firefox|fxios/i)) {
        scrollTimelineEnd = 'top -580%';
    }

    if (isMobileLayout() || baseStore.isTouchDevice()) {
        scrollTimelineEnd = 'top -4000px';
    }

    let scrollTimelineTrigger = '.animation-block';

    // With reduced motion the timeline is not scrubbed: the trigger created at
    // the end of this function switches it between its labels instead.
    const reducedMotion = prefersReducedMotion();

    ///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
    // GSAP TIMELINE
    const timeline = gsap.timeline({
        paused: reducedMotion,
        scrollTrigger: reducedMotion ? undefined : {
            trigger: scrollTimelineTrigger,
            start: 'top 0%',
            end: scrollTimelineEnd,
            scrub: 1,
            pin: scrollTimelineTrigger,
        }
    });

    ///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
    // CHARACTER INSIDE THE NFT CARD
    // The character and the grey card it shrinks into are separate layers with
    // their own tweens. Whenever the timeline renders, the character is clipped
    // to the card's current rectangle, so it never hangs out of the card while
    // the hero scrolls away (both scroll directions, every layout).
    const cardFrame = document.querySelector('.header .inner-container') as HTMLElement;
    const card = document.querySelector('.header .grey-background') as HTMLElement;
    const characterLayer = document.querySelector('.header .intro-character') as HTMLElement;

    const clipCharacterToCard = (): void => {
        const frame = cardFrame.getBoundingClientRect();
        const rect = card.getBoundingClientRect();
        const radius = parseFloat(getComputedStyle(card).borderTopLeftRadius) || 0;
        const radiusX = radius * rect.width / card.offsetWidth;
        const radiusY = radius * rect.height / card.offsetHeight;
        characterLayer.style.clipPath = `inset(${rect.top - frame.top}px ${frame.right - rect.right}px `
            + `${frame.bottom - rect.bottom}px ${rect.left - frame.left}px round ${radiusX}px / ${radiusY}px)`;
    };

    timeline.eventCallback('onUpdate', clipCharacterToCard);
    // refreshes (resize rebuilds, restored scroll positions) render without callbacks
    ScrollTrigger.addEventListener('refresh', clipCharacterToCard);

    ///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
    // GSAP ANIMATIONS
    if (!isMobileLayout()) {
        let XSectionRobotInfo = 50 * vw;

        if (window.innerWidth < 900) {
            XSectionRobotInfo = 55 * vw;
        }

        timeline
        .add('header-animation')
        .to('.header .honeycombs', {duration: .3, y: 50 * vh, opacity: 0, ease: 'linear'}, 'header-animation')
        .to('.header .bullets', {duration: .3, opacity: 0, ease: 'linear'}, 'header-animation')
        .to('.header .bullets .bullet-left', {duration: .3, x: -10 * vw, ease: 'linear'}, 'header-animation')
        .to('.header .bullets .bullet-right', {duration: .3, x: 10 * vw, ease: 'linear'}, 'header-animation')
        .to('.header .bullets .bullet-center', {duration: .3, y: 10 * vw, ease: 'linear'}, 'header-animation')
        .to('.header .title', {duration: 1, delay: .3, y: -90 * vh - 30 * baseFontSize, ease: 'linear'}, 'header-animation')
        .to('.header .info', {duration: 1, delay: .3, y: -90 * vh - 30 * baseFontSize, ease: 'linear'}, 'header-animation')
        .to('.header .logo', {duration: 1, delay: .3, y: -100 * vh, rotate: 45, opacity: 0, ease: 'linear'}, 'header-animation')
        .to('.header .character', {duration: 1, delay: .3, y: 15 * vh, scale: .85, ease: 'linear'}, 'header-animation')
        .to('.header .grey-background-container', {duration: 1, delay: .3, y: 85 * vh, scale: .45, ease: 'linear'}, 'header-animation')
        .to('.header .grey-background', {duration: 1, delay: .3, x: 3 * vw, ease: 'linear'}, 'header-animation')
        .from('.header .info-2 .title-red', {duration: 1, delay: .3, x: -90 * vw, ease: 'linear'}, 'header-animation')
        .from('.header .info-2 .small-title-container', {duration: 1, delay: .3, x: 90 * vw, ease: 'linear'}, 'header-animation')
        .from('.header .card-container-1', {duration: 1, delay: .3, y: 80 * vh}, 'header-animation')
        .from('.header .card-container-2', {duration: 1, delay: .3, y: 120 * vh}, 'header-animation')
        .from('.header .card-container-3', {duration: 1, delay: .3, y: 140 * vh}, 'header-animation')
        .from('.header .card-container-4', {duration: 1, delay: .3, y: 80 * vh}, 'header-animation')

        .add('header-animation-2')
        .to('.header .card-container-1', {duration: 1.5, y: -20 * vh}, 'header-animation-2')
        .to('.header .card-container-2', {duration: 1.5, y: -10 * vh}, 'header-animation-2')
        .to('.header .card-container-3', {duration: 1.5, y: -10 * vh}, 'header-animation-2')
        .to('.header .card-container-4', {duration: 1.5, y: -20 * vh}, 'header-animation-2')
        .to('.header .inner-container', {duration: 1.3, y: -200 * vh, ease: 'linear'}, 'header-animation-2')
        .to('.header .logo-blurred', {duration: .5, delay: .5, opacity: 0, ease: 'linear'}, 'header-animation-2')
        .to('.header', {duration: .5, delay: 1, autoAlpha: 0, ease: 'linear'}, 'header-animation-2')
        .from('.block-bullets', {duration: .8, delay: .7, y: 40 * vh, autoAlpha: 0, ease: 'linear'}, 'header-animation-2')

        .add('section-tablet')
        .to('.block-bullets .background', {duration: 1, x: -5 * vw, ease: 'linear'}, 'section-tablet')
        .to('.section-tablet .topics', {duration: 1, y: -55 * vh, ease: 'linear'}, 'section-tablet')
        .to('.tablet', {duration: 1, x: -5 * vw, ease: 'linear'}, 'section-tablet')
        .fromTo('.robot', 
        {duration: 1, x: 50 * vw + 29 * baseFontSize, y: -2 * baseFontSize, scale: 1.3, opacity: 1, ease: 'linear'}, 
        {duration: 1, x: 50 * vw + 25 * baseFontSize, y: -2 * baseFontSize, scale: 1.3, opacity: 1, ease: 'linear'}, 'section-tablet')
        .to('.block-bullets .aim', {duration: 1, x: -5 * vw, y: -4 * vh, ease: 'linear'}, 'section-tablet')

        .add('section-robot')
        .fromTo('.block-bullets .background', 
        {duration: 1, y: -11 * vw, ease: 'linear'}, 
        {duration: 1, y: -2 * vw, x: -25 * vw, ease: 'linear'}, 'section-robot')
        .to('.tablet', {duration: 1, x: -55 * vw, y: 10 * vh, scale: .8, ease: 'linear'}, 'section-robot')
        .to('.tablet-normal', {duration: 1, opacity: 0, ease: 'linear'}, 'section-robot')
        .from('.tablet-blurred', {duration: 1, opacity: 0, ease: 'linear'}, 'section-robot')
        .to('.section-tablet .bullet-container', {duration: 1, y: 30 * vh, opacity: 0, ease: 'linear'}, 'section-robot')
        .to('.section-tablet .topics', {duration: 1, y: -130 * vh, ease: 'linear'}, 'section-robot')
        .to('.section-tablet .info', {duration: 1, x: -50 * vw, ease: 'linear'}, 'section-robot')
        .from('.section-robot .topics', {duration: 1, y: 100 * vh, ease: 'linear'}, 'section-robot')
        .from('.section-robot .info', {duration: 1, x: XSectionRobotInfo, ease: 'linear'}, 'section-robot')
        .to('.robot', {duration: 1, x: 0, y: 0, scale: 1, ease: 'linear'}, 'section-robot')
        .to('.robot-blurred', {duration: 1, opacity: 0, ease: 'linear'}, 'section-robot')
        .from('.robot-normal', {duration: 1, opacity: 0, ease: 'linear'}, 'section-robot')
        .to('.block-bullets .aim', {duration: 1, x: 0, y: 0, ease: 'linear'}, 'section-robot')

        .add('section-robot-2')
        .to('.block-bullets .background', {duration: 1, y: -5 * vw, x: -30 * vw, ease: 'linear'}, 'section-robot-2')
        .to('.tablet', {duration: 1, x: -65 * vw, y: 20 * vh, opacity: 0, ease: 'linear'}, 'section-robot-2')
        .to('.section-robot .topics', {duration: 1, y: -90 * vh, ease: 'linear'}, 'section-robot-2')
        .to('.robot', {duration: 1, x: -3 * vw, y: 9 * vh, ease: 'linear'}, 'section-robot-2')
        .to('.block-bullets .aim', {duration: 1, x: -1 * vw, y: -14 * vh, ease: 'linear'}, 'section-robot-2')
        .to('.section-tablet', {duration: .1, display: 'none', ease: 'linear'}, 'section-robot-2')

        .add('section-laptop1')
        .to('.block-bullets .background', {duration: 1, y: -44 * vw, x: -100 * vw, ease: 'linear'}, 'section-laptop1')
        .from('.block-bullets .background-transition', {duration: 1, opacity: 0, ease: 'linear'}, 'section-laptop1')
        .to('.section-robot .info', {duration: 1, x: XSectionRobotInfo, ease: 'linear'}, 'section-laptop1')
        .to('.section-robot .topics', {duration: 1, y: -180 * vh, ease: 'linear'}, 'section-laptop1')
        .to('.robot', {duration: 1, x: -50 * vw - 5 * baseFontSize, y: -90 * vh, ease: 'linear'}, 'section-laptop1')
        .to('.robot-blurred', {duration: 1, opacity: 1, ease: 'linear'}, 'section-laptop1')
        .to('.robot-normal', {duration: 1, opacity: 0, ease: 'linear'}, 'section-laptop1')
        .to('.block-bullets .aim', {duration: 1, x: 13 * vw, y: 2 * vh, ease: 'linear'}, 'section-laptop1')
        .from('.section-laptop-1 .info', {duration: 1, y: 7 * vh, autoAlpha: 0, ease: 'linear'}, 'section-laptop1')
        .from('.laptop1', {duration: 1, x: 20 * vw + 40 * baseFontSize, y: 50 * vh + 40 * baseFontSize, ease: 'linear'}, 'section-laptop1')

        .add('section-laptop1-2')
        .to('.block-bullets .background', {duration: 1, y: -52 * vw, x: -20 * vw, ease: 'linear'}, 'section-laptop1-2')
        .to('.robot', {duration: 1, opacity: 0, ease: 'linear'}, 'section-laptop1-2')
        .to('.section-laptop-1 .info', {duration: 1, x: -55 * vw, ease: 'linear'}, 'section-laptop1-2')
        .to('.laptop1', {duration: 1, x: 20 * vw + 80 * baseFontSize, ease: 'linear'}, 'section-laptop1-2')
        .to('.block-bullets .aim', {duration: 1, x: 0, y: -7 * vh, ease: 'linear'}, 'section-laptop1-2')
        .from('.section-laptop-2 .info', {duration: 1, y: 7 * vh, autoAlpha: 0, ease: 'linear'}, 'section-laptop1-2')
        .from('.section-laptop-2 .topics', {duration: 1, y: 100 * vh, ease: 'linear'}, 'section-laptop1-2')
        .from('.laptop2', {duration: 1, x: -50 * vw - 40 * baseFontSize, ease: 'linear'}, 'section-laptop1-2')

        .add('section-laptop2')
        .to('.block-bullets .background', {duration: 1, x: -25 * vw, ease: 'linear'}, 'section-laptop2')
        .to('.section-laptop-2 .topics', {duration: 1, y: -60 * vh, ease: 'linear'}, 'section-laptop2')
        .to('.laptop2', {duration: 1, x: -5 * vw, ease: 'linear'}, 'section-laptop2')
        .to('.block-bullets .aim', {duration: 1, x: -2 * vw, ease: 'linear'}, 'section-laptop2')

        ///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
        // GSAP TIMELINE 2 - BENEFITS CARDS ANIMATION
        if (!reducedMotion) {
            const timeline2 = gsap.timeline({
                scrollTrigger: {
                    trigger: '.section-benefits',
                    start: 'top 100%',
                    end: 'top -35%',
                    scrub: 1,
                }
            });

            timeline2
            .add('cards-animation')
            .from('.section-benefits .card-1', {duration: 1, x: -60 * vw, ease: 'linear'}, 'cards-animation')
            .from('.section-benefits .card-2', {duration: 1, delay: .5, x: -60 * vw, ease: 'linear'}, 'cards-animation')
            .from('.section-benefits .card-3', {duration: 1, x: 60 * vw, ease: 'linear'}, 'cards-animation')
            .from('.section-benefits .card-4', {duration: 1, delay: .5, x: 60 * vw, ease: 'linear'}, 'cards-animation')
        }

    } else {
        timeline
        .add('header-animation')
        .to('.header .honeycombs', {duration: .3, y: 50 * vh, opacity: 0, ease: 'linear'}, 'header-animation')
        .to('.header .bullets', {duration: .3, opacity: 0, ease: 'linear'}, 'header-animation')
        .to('.header .bullets .bullet-left', {duration: .3, x: -10 * vw, ease: 'linear'}, 'header-animation')
        .to('.header .bullets .bullet-right', {duration: .3, x: 10 * vw, ease: 'linear'}, 'header-animation')
        .to('.header .title', {duration: 1, delay: .3, y: -90 * vh - 30 * baseFontSize, ease: 'linear'}, 'header-animation')
        .to('.header .info', {duration: 1, delay: .3, y: -90 * vh - 30 * baseFontSize, ease: 'linear'}, 'header-animation')
        .to('.header .socials-list', {duration: .6, delay: .3, x: 70 * vw, opacity: 0, ease: 'linear'}, 'header-animation')
        .to('.header .logo', {duration: .8, delay: .3, y: -120 * vh, rotate: 45, opacity: 0, ease: 'linear'}, 'header-animation')
        .to('.header .character', {duration: 1, delay: .3, x: -2 * vh, y: 13 * vh, scale: .7, ease: 'linear'}, 'header-animation')
        .to('.header .grey-background-container', {duration: 1, delay: .3, y: 82 * vh, scaleX: .4, scaleY: .38, ease: 'linear'}, 'header-animation')
        .to('.header .grey-background', {duration: 1, delay: .3, x: 2 * vw, ease: 'linear'}, 'header-animation')
        .from('.header .info-2 .title-red', {duration: 1, delay: .3, x: -120 * vw, ease: 'linear'}, 'header-animation')
        .from('.header .info-2 .small-title-container', {duration: 1, delay: .3, x: 120 * vw, ease: 'linear'}, 'header-animation')
        .from('.header .card-container-1', {duration: 1, delay: .3, y: 80 * vh}, 'header-animation')
        .from('.header .card-container-2', {duration: 1, delay: .3, y: 120 * vh}, 'header-animation')
        .from('.header .card-container-3', {duration: 1, delay: .3, y: 140 * vh}, 'header-animation')
        .from('.header .card-container-4', {duration: 1, delay: .3, y: 80 * vh}, 'header-animation')

        .add('header-animation-2')
        .to('.header .card-container-1', {duration: 1.5, y: -20 * vh}, 'header-animation-2')
        .to('.header .card-container-2', {duration: 1.5, y: -10 * vh}, 'header-animation-2')
        .to('.header .card-container-3', {duration: 1.5, y: -10 * vh}, 'header-animation-2')
        .to('.header .card-container-4', {duration: 1.5, y: -20 * vh}, 'header-animation-2')
        .to('.header .inner-container', {duration: 1.7, y: -150 * vh, ease: 'linear'}, 'header-animation-2')
        .to('.header', {duration: .5, delay: 1.2, autoAlpha: 0, ease: 'linear'}, 'header-animation-2')
        .from('.block-bullets', {duration: .8, delay: .9, y: 50 * vh, autoAlpha: 0, ease: 'linear'}, 'header-animation-2')

        .add('section-tablet')
        .to('.section-tablet .topics', {duration: 1, x: -30 * vw - 30 * vw - 260 * 3 + window.innerWidth, ease: 'linear'}, 'section-tablet')
        .to('.tablet', {duration: 1, x: -4 * vw, y: -4 * vh, ease: 'linear'}, 'section-tablet')
        .to('.block-bullets .aim', {duration: 1, x: -7 * vw, y: -2 * vh, ease: 'linear'}, 'section-tablet')

        .add('section-robot')
        .fromTo('.block-bullets .background', 
        {duration: 1, y: -11 * vw, ease: 'linear'}, 
        {duration: 1, y: -2 * vw, x: -25 * vw, ease: 'linear'}, 'section-robot')
        .to('.tablet', {duration: 1, x: -110 * vw, y: 20 * vh, scale: .8, opacity: 0, ease: 'linear'}, 'section-robot')
        .to('.section-tablet', {duration: 1, x: -105 * vw, y: 10 * vh, autoAlpha: 0, ease: 'linear'}, 'section-robot')
        .to('.block-bullets .aim', {duration: 1, x: 0, y: -1 * vh, ease: 'linear'}, 'section-robot')
        .from('.robot', {duration: 1, x: 105 * vw, y: -50 * vh, ease: 'linear'}, 'section-robot')
        .from('.section-robot .info', {duration: 1, y: '-65%', ease: 'linear'}, 'section-robot')
        .from('.section-robot', {duration: 1, x: 105 * vw, ease: 'linear'}, 'section-robot')

        .add('section-robot-2')
        .to('.section-robot .topics', {duration: 1.2, x: -30 * vw - 40 * vw - 260 * 4 + window.innerWidth, ease: 'linear'}, 'section-robot-2')
        .to('.robot', {duration: 1.2, x: -5 * vw, y: -5 * vh, ease: 'linear'}, 'section-robot-2')
        .to('.block-bullets .aim', {duration: 1.2, x: -7 * vw, y: -6 * vh, ease: 'linear'}, 'section-robot-2')

        .add('section-laptop1')
        .to('.block-bullets .background', {duration: 1, y: -44 * vw, x: -100 * vw, ease: 'linear'}, 'section-laptop1')
        .from('.block-bullets .background-transition', {duration: 1, opacity: 0, ease: 'linear'}, 'section-laptop1')
        .to('.robot', {duration: 1, x: -110 * vw, y: -20 * vh, scale: .8, opacity: 0, ease: 'linear'}, 'section-laptop1')
        .to('.section-robot', {duration: 1, x: -105 * vw, y: -10 * vh, autoAlpha: 0, ease: 'linear'}, 'section-laptop1')
        .to('.block-bullets .aim', {duration: 1, x: -11 * vw, y: 11 * vh, ease: 'linear'}, 'section-laptop1')
        .from('.laptop1', {duration: 1, x: 105 * vw, y: 30 * vh, ease: 'linear'}, 'section-laptop1')
        .from('.section-laptop-1', {duration: 1, x: 105 * vw, ease: 'linear'}, 'section-laptop1')

        .add('section-laptop1-2')
        .to('.block-bullets .background', {duration: 1, y: -52 * vw, x: -20 * vw, ease: 'linear'}, 'section-laptop1-2')
        .to('.laptop1', {duration: 1, x: 110 * vw, y: -20 * vh, scale: .8, opacity: 0, ease: 'linear'}, 'section-laptop1-2')
        .to('.section-laptop-1', {duration: 1, x: 105 * vw, y: -15 * vh, autoAlpha: 0, ease: 'linear'}, 'section-laptop1-2')
        .to('.block-bullets .aim', {duration: 1, x: 11 * vw, y: -3 * vh, ease: 'linear'}, 'section-laptop1-2')
        .from('.laptop2', {duration: 1, x: -105 * vw, y: 30 * vh, ease: 'linear'}, 'section-laptop1-2')
        .from('.section-laptop-2', {duration: 1, x: -105 * vw, y: 20 * vh, opacity: 0, ease: 'linear'}, 'section-laptop1-2')

        .add('section-laptop2')
        .to('.section-laptop-2 .topics', {duration: 1.2, x: -30 * vw - 30 * vw - 260 * 3 + window.innerWidth, ease: 'linear'}, 'section-laptop2')
        .to('.laptop2', {duration: 1.2, x: -4 * vw, y: -4 * vh, ease: 'linear'}, 'section-laptop2')
        .to('.block-bullets .aim', {duration: 1.2, x: -4 * vw, y: -6 * vh, ease: 'linear'}, 'section-laptop2')
    }

    ///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
    // REDUCED MOTION - SAME PINNED SCENES WITHOUT SCROLL-LINKED MOVEMENT
    // Each label is the resting state of a scene; the scene closest to the
    // scroll position is shown and swapped instantly.
    if (reducedMotion) {
        const steps = [...Object.keys(timeline.labels).map((label) => timeline.labels[label]), timeline.duration()];
        let currentStep = -1;

        ScrollTrigger.create({
            trigger: scrollTimelineTrigger,
            start: 'top 0%',
            end: scrollTimelineEnd,
            pin: scrollTimelineTrigger,
            onUpdate: self => {
                const time = self.progress * timeline.duration();
                const step = steps.reduce((closest, t) => (Math.abs(t - time) < Math.abs(closest - time) ? t : closest));
                if (step !== currentStep) {
                    currentStep = step;
                    timeline.seek(step);
                    clipCharacterToCard();
                }
            }
        });
    }

    // Runs when the gsap.context is reverted. The paused reduced-motion
    // timeline has no ScrollTrigger to remove it, so it is killed here.
    return () => {
        ScrollTrigger.removeEventListener('refresh', clipCharacterToCard);
        characterLayer.style.removeProperty('clip-path');
        if (reducedMotion) timeline.kill();
    };
};

// Rebuilt after viewport changes; reverted only once the page has faded out
usePageAnimation(initAnimation, prefersReducedMotion() ? undefined : afterLoad);

// Every scene stays in the DOM inside the pinned block. Buttons and links of
// scenes that are out of view are made inert so keyboard users can't tab to them.
let sceneObserver: IntersectionObserver | null = null;

onMounted(() => {
    html.value = document.querySelector('html');
    html.value!.style.scrollBehavior = 'smooth';

    sceneObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => entry.target.toggleAttribute('inert', entry.intersectionRatio < .5));
    }, { threshold: [0, .5] });
    document.querySelectorAll('.animation-block a, .animation-block button').forEach((el) => sceneObserver?.observe(el));
})

onBeforeUnmount(() => {
    html.value!.style.scrollBehavior = 'unset';
    sceneObserver?.disconnect();
})
</script>

<template>
    <div class="page page-landing">
        <div class="animation-block">
            <LandingHeader />
            <BulletsBlock />
        </div>
        <SectionBenefits />
        <SectionLast />
        <AppFooter />
    </div>
</template>

<style lang="scss" scoped>
.page-landing {
    
    .animation-block {
        height: 100vh;
        width: 100%;
    }
}
</style>