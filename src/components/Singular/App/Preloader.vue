<script setup lang="ts">
// Initial preloader (Figma frames "Preloader1" / "Preloader2"): a red target on
// black that turns a quarter, zooms through the viewport and reveals the page.
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { gsap } from 'gsap';
import { useBaseStore } from '@/stores';
import { prefersReducedMotion } from '@/utils/media';
import { lockScroll, unlockScroll } from '@/utils/scroll';
import targetSvg from '@/assets/svg/App/preloader-target.svg';

const baseStore = useBaseStore();
const visible = ref(true);
const root = ref<HTMLElement | null>(null);
let timeline: gsap.core.Timeline | null = null;
let safetyTimer = 0;

const finish = (): void => {
    if (!visible.value) return;
    visible.value = false;
    unlockScroll('preloader');
    baseStore.hidePreloader();
};

onMounted(() => {
    lockScroll('preloader');

    if (prefersReducedMotion()) {
        timeline = gsap.timeline({ onComplete: finish }).to(root.value, { duration: .3, delay: .2, autoAlpha: 0 });
        return;
    }

    timeline = gsap.timeline({ onComplete: finish })
        .from('.preloader__target', { duration: .5, scale: .6, autoAlpha: 0, ease: 'power2.out' })
        .from('.preloader__dot', { duration: .4, scale: 0, ease: 'back.out(3)' }, '-=.2')
        .to('.preloader__target-group', { duration: .55, rotate: 90, ease: 'power2.inOut' }, '+=.05')
        .to('.preloader__target-group', { duration: .6, scale: 14, ease: 'power3.in' })
        .to(root.value, { duration: .35, autoAlpha: 0, ease: 'none' }, '-=.3');

    // Safety net: never keep the page covered if the timeline is interrupted
    // (e.g. a background tab where animation frames are throttled).
    safetyTimer = window.setTimeout(finish, 4000);
});

onBeforeUnmount(() => {
    timeline?.kill();
    window.clearTimeout(safetyTimer);
    finish();
});
</script>

<template>
    <div v-if="visible" ref="root" class="preloader" role="status" aria-live="polite">
        <span class="visually-hidden">Loading MetaSniper…</span>
        <div class="preloader__target-group" aria-hidden="true">
            <img class="preloader__target" :src="targetSvg" alt="">
            <img class="preloader__dot" :src="targetSvg" alt="">
        </div>
    </div>
</template>

<style lang="scss" scoped>
.preloader {
    position: fixed;
    inset: 0;
    z-index: 3000;
    @include flex-center;
    background-color: #000000;

    &__target-group {
        position: relative;
        @include flex-center;
        width: 22.6rem;
        height: 22.6rem;

        @media only screen and (max-width: 850px) {
            width: 270px;
            height: 270px;
        }
    }

    &__target {
        width: 100%;
        height: 100%;
    }

    &__dot {
        position: absolute;
        top: 50%;
        left: 50%;
        width: 10.6%;
        height: 10.6%;
        margin: -5.3% 0 0 -5.3%;
    }
}
</style>
