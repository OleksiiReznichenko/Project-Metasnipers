<script setup lang="ts">
// Landing slide s8: endless carousel of result cards + subscription price.
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { gsap } from 'gsap';
import { useDemoTokenStore } from '@/stores/demoToken';
import { resultCards } from '@/data/landing';
import type { ResultCard } from '@/data/landing';
import { TOKEN_PRICE_ETH } from '@/services/demoChain';
import { isMobileLayout, prefersReducedMotion } from '@/utils/media';
import BtnRed from '@/components/Reusable/Button/BtnRed.vue';
import ethIcon from '@/assets/svg/Landing/ethereum.svg';
import linesLeft from '@/assets/svg/Landing/price-lines-left.svg';
import linesRight from '@/assets/svg/Landing/price-lines-right.svg';

const tokenStore = useDemoTokenStore();

const viewport = ref<HTMLElement | null>(null);
const track = ref<HTMLElement | null>(null);
// Starts paused for visitors who prefer reduced motion; the button still plays it.
const userPaused = ref(prefersReducedMotion());
const inView = ref(false);
// The track moves by exactly one card set and repeats, so the set is rendered
// as many times as the window needs to stay covered (twice, except on very
// wide windows).
const copies = ref(2);
let loop: gsap.core.Tween | null = null;
let observer: IntersectionObserver | null = null;
let resizeTimer = 0;

const slides = computed(() => {
    const list: ResultCard[] = [];
    for (let i = 0; i < copies.value; i++) list.push(...resultCards);
    return list;
});

// Plays while the carousel is on screen, unless the visitor paused it.
const shouldPlay = computed(() => inView.value && !userPaused.value);

watch(shouldPlay, (play) => {
    if (play) loop?.play();
    else loop?.pause();
});

const copiesNeeded = (): number => {
    const items = track.value?.children;
    if (!items || !viewport.value || items.length <= resultCards.length) return copies.value;
    const setWidth = (items[resultCards.length] as HTMLElement).offsetLeft - (items[0] as HTMLElement).offsetLeft;
    return setWidth > 0 ? Math.max(2, Math.ceil(viewport.value.clientWidth / setWidth) + 1) : copies.value;
};

// (Re)creates the loop for the current layout, keeping its position in the set.
const buildLoop = async (): Promise<void> => {
    const progress = loop ? loop.progress() : 0;
    const needed = copiesNeeded();
    if (needed !== copies.value) {
        copies.value = needed;
        await nextTick();
    }
    if (!track.value) return;
    loop?.kill();
    loop = gsap.fromTo(track.value, { xPercent: 0 }, {
        xPercent: -100 / copies.value,
        duration: isMobileLayout() ? 22 : 38,
        ease: 'none',
        repeat: -1,
        paused: true,
    });
    loop.progress(progress);
    if (shouldPlay.value) loop.play();
};

const onResize = (): void => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(buildLoop, 200);
};

onMounted(() => {
    buildLoop();
    observer = new IntersectionObserver(([entry]) => {
        inView.value = entry.isIntersecting;
    });
    if (viewport.value) observer.observe(viewport.value);
    window.addEventListener('resize', onResize);
});

onBeforeUnmount(() => {
    observer?.disconnect();
    window.removeEventListener('resize', onResize);
    window.clearTimeout(resizeTimer);
    loop?.kill();
    loop = null;
});
</script>

<template>
    <section class="section-last" aria-labelledby="pricing-title">
        <div class="results">
            <h2 class="visually-hidden">Example results</h2>
            <div ref="viewport" class="results__viewport">
                <ul ref="track" class="results__track">
                    <li v-for="(card, index) in slides" :key="index" class="results__slide"
                        :aria-hidden="index >= resultCards.length ? 'true' : undefined">
                        <img class="results__image" :src="card.image" :alt="index >= resultCards.length ? '' : card.alt"
                            loading="lazy" width="573" height="573">
                    </li>
                </ul>
            </div>
            <div class="results__meta">
                <p class="results__caption">Example trading results from the original design.</p>
                <button type="button" class="results__toggle" @click="userPaused = !userPaused">
                    <svg v-if="userPaused" width="10" height="12" viewBox="0 0 10 12" aria-hidden="true"
                        xmlns="http://www.w3.org/2000/svg">
                        <path d="M0 0L10 6L0 12Z" fill="currentColor" />
                    </svg>
                    <svg v-else width="10" height="12" viewBox="0 0 10 12" aria-hidden="true"
                        xmlns="http://www.w3.org/2000/svg">
                        <path d="M0 0H3.5V12H0ZM6.5 0H10V12H6.5Z" fill="currentColor" />
                    </svg>
                    <span>{{ userPaused ? 'Play' : 'Pause' }} carousel</span>
                </button>
            </div>
        </div>

        <div class="price">
            <img class="price__lines price__lines--left" :src="linesLeft" alt="" aria-hidden="true">
            <img class="price__lines price__lines--right" :src="linesRight" alt="" aria-hidden="true">
            <div class="price__circle" aria-hidden="true"></div>

            <div class="price__content">
                <p class="price__amount">
                    <img class="price__eth" :src="ethIcon" alt="">
                    <span class="price__value">{{ TOKEN_PRICE_ETH }}</span>
                    <span class="visually-hidden"> ETH</span>
                    <span class="price__period">/month</span>
                </p>
                <h2 id="pricing-title" class="price__title">To start <span class="red">sniping</span></h2>
                <p class="price__text">Try buying a token with a demo wallet. No real payment is required.</p>
                <BtnRed text="Get a token" class="price__button" @click="tokenStore.openDialog('purchase')" />
            </div>
        </div>
    </section>
</template>

<style lang="scss" scoped>
@function mu($px) {
    @return calc(#{$px} * var(--mu));
}

.section-last {
    --mu: min(calc(100vw / 375), 1.6px);
    position: relative;
    z-index: 10;
    width: 100%;
    overflow: hidden;
    padding-top: 12.8rem;
    background: linear-gradient(180deg, #141414 0%, #000000 100%);

    @media only screen and (max-width: 850px) {
        padding-top: mu(92);
    }
}

// ---------------------------------------------------------------- carousel

.results {
    position: relative;
    z-index: 2;

    &__viewport {
        overflow: hidden;
    }

    &__track {
        display: flex;
        width: max-content;
        will-change: transform;
    }

    &__slide {
        flex-shrink: 0;
        width: 48.97rem;
        margin-right: 2.56rem;

        @media only screen and (max-width: 850px) {
            width: mu(313);
            margin-right: mu(16.4);
        }
    }

    &__image {
        width: 100%;
        height: auto;
        aspect-ratio: 1;
        border-radius: 1.71rem;

        @media only screen and (max-width: 850px) {
            border-radius: mu(11);
        }
    }

    &__meta {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 2rem;
        width: calc(100% - 13.7rem);
        margin: 1.6rem auto 0;

        @media only screen and (max-width: 850px) {
            flex-direction: column;
            align-items: flex-start;
            gap: 10px;
            width: calc(100% - 32px);
            margin-top: 14px;
        }
    }

    &__caption {
        font-size: max(12px, 1.2rem);
        color: var(--color-muted);

        @media only screen and (max-width: 850px) {
            font-size: 12px;
        }
    }

    &__toggle {
        display: flex;
        align-items: center;
        gap: .8rem;
        flex-shrink: 0;
        padding: .6rem 1.2rem;
        font-size: 1.2rem;
        font-weight: 600;
        color: var(--color-muted);
        border: 1px solid #2A2A2A;
        border-radius: 99px;
        transition: color .3s, border-color .3s;

        &:hover,
        &:focus-visible {
            color: var(--color-white);
            border-color: var(--color-red);
        }

        @media only screen and (max-width: 850px) {
            gap: 8px;
            padding: 6px 12px;
            font-size: 12px;
        }
    }
}

// ---------------------------------------------------------------- price

.price {
    position: relative;
    display: flex;
    justify-content: center;
    height: 85rem;
    margin-top: 3.4rem;

    @media only screen and (max-width: 850px) {
        height: mu(470);
        margin-top: mu(30);
    }

    &__lines {
        position: absolute;
        height: auto;
        pointer-events: none;

        &--left {
            top: 15.4rem;
            left: 0;
            width: 37.1rem;
        }

        &--right {
            top: 0;
            right: 0;
            width: 43.4rem;
        }

        @media only screen and (max-width: 850px) {
            &--left {
                top: mu(70);
                left: mu(-60);
                width: mu(150);
            }

            &--right {
                top: mu(20);
                right: mu(-70);
                width: mu(170);
            }
        }
    }

    &__circle {
        position: absolute;
        top: 6.6rem;
        left: calc(50% - 40.3rem);
        width: 80.6rem;
        height: 80.6rem;
        border-radius: 50%;
        background: linear-gradient(180deg, rgba(0, 0, 0, .3) 0%, rgba(0, 0, 0, 0) 100%);

        @media only screen and (max-width: 850px) {
            top: mu(90);
            left: calc(50% - #{mu(177)});
            width: mu(354);
            height: mu(354);
        }
    }

    &__content {
        position: relative;
        z-index: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        padding-top: 28rem;
        text-align: center;

        @media only screen and (max-width: 850px) {
            padding-top: mu(156);
        }
    }

    &__amount {
        display: flex;
        align-items: flex-end;
        gap: 1.28rem;
        margin-left: 1.5rem;
        font-family: BasementGrotesque;
        font-weight: 800;
        line-height: 1.2;

        @media only screen and (max-width: 850px) {
            gap: mu(6);
            margin-left: 0;
        }
    }

    &__eth {
        width: 5.04rem;
        height: auto;
        margin-bottom: 1.95rem;

        @media only screen and (max-width: 850px) {
            width: mu(22);
            margin-bottom: mu(9);
        }
    }

    &__value {
        font-size: 10.94rem;
        color: var(--color-red);

        @media only screen and (max-width: 850px) {
            font-size: mu(48);
        }
    }

    &__period {
        margin: 0 0 1.95rem .4rem;
        font-size: 2.73rem;

        @media only screen and (max-width: 850px) {
            margin: 0 0 mu(10) mu(2);
            font-size: mu(16);
        }
    }

    &__title {
        margin-top: .4rem;
        font-family: BasementGrotesque;
        font-weight: 800;
        font-size: 6.15rem;
        line-height: 1.2;
        text-transform: uppercase;
        white-space: nowrap;

        @media only screen and (max-width: 850px) {
            margin-top: mu(4);
            font-size: mu(28);
        }
    }

    &__text {
        max-width: 48.7rem;
        margin-top: 3.42rem;
        font-weight: 500;
        font-size: 1.71rem;
        line-height: 1.2;

        @media only screen and (max-width: 850px) {
            max-width: mu(270);
            margin-top: mu(12);
            font-size: mu(14);
        }
    }

    &__button {
        margin-top: 3.42rem;

        @media only screen and (max-width: 850px) {
            margin-top: mu(24);
        }
    }
}
</style>
