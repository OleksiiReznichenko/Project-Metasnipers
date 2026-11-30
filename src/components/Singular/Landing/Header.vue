<script setup lang="ts">
// Landing hero: slide "s1" (SNIPE like a pro) that turns into slide "s2"
// (NFT management tool) through the scroll timeline in pages/Index.vue.
//
// Every class used by that timeline (.honeycombs, .bullets,
// .bullet-left/-center/-right, .title, .info, .logo, .character,
// .grey-background(-container), .info-2, .title-red, .small-title-container,
// .card-container-1…4, .logo-blurred, .socials-list, .inner-container) is kept
// exactly as the timeline expects it.
//
// The entrance animation (Figma frame "Preloader2") runs on the .intro-*
// wrappers so it never fights the scroll timeline over the same transform.
import { onBeforeUnmount, onMounted } from 'vue';
import { gsap } from 'gsap';
import { useBaseStore } from '@/stores';
import BtnRed from '@/components/Reusable/Button/BtnRed.vue';
import NftCard from '@/components/Reusable/NftCard/NftCard.vue';
import SocialLinks from '@/components/Reusable/Socials/SocialLinks.vue';
import { heroCards } from '@/data/landing';
import { isMobileLayout, prefersReducedMotion } from '@/utils/media';
import LogoImg from '@/assets/svg/Logo.svg';
import character from '@/assets/img/Landing/character.webp';
import honeycomb from '@/assets/img/Landing/honeycomb.webp';
import bulletLeft from '@/assets/svg/Landing/bullet-left.svg';
import bulletCenter from '@/assets/svg/Landing/bullet-center.svg';
import bulletRight from '@/assets/svg/Landing/bullet-right.svg';
import backgroundLines from '@/assets/svg/bg.svg';
import glow from '@/assets/img/TOS/tos-bg.png';

const baseStore = useBaseStore();
let intro: gsap.core.Timeline | null = null;

onMounted(() => {
    if (prefersReducedMotion() || window.scrollY > 0) return;
    const isMobile = isMobileLayout();
    // On the first visit the hero waits for the preloader's zoom; when the
    // visitor comes back from another page it starts with the page fade-in.
    const delay = baseStore.preloaderVisible ? .95 : .25;
    intro = gsap.timeline({ delay, defaults: { duration: 1.15, ease: 'power3.out' } })
        .from('.header .grey-background', { opacity: 0, duration: .8, ease: 'none' }, 0)
        .from('.header .intro-title', { yPercent: -70, opacity: 0 }, 0)
        .from('.header .intro-character', { yPercent: 75 }, .05)
        .from('.header .intro-logo', { yPercent: 80, opacity: 0 }, .1)
        .from('.header .intro-left', { xPercent: isMobile ? -110 : -60, opacity: 0 }, .15)
        .from('.header .intro-right', { xPercent: isMobile ? 110 : 60, opacity: 0 }, .15)
        .from('.header .intro-honeycomb', { opacity: 0, scale: 1.15, duration: 1.4 }, .2);
});

onBeforeUnmount(() => {
    intro?.kill();
});
</script>

<template>
    <section class="header section" aria-labelledby="hero-title">
        <div class="header__backdrop" aria-hidden="true">
            <img class="header__lines" :src="backgroundLines" alt="">
        </div>
        <img class="logo-blurred" :src="glow" alt="" aria-hidden="true">

        <div class="inner-container">
            <div class="grey-background-container" aria-hidden="true">
                <div class="grey-background"></div>
            </div>

            <div class="intro intro-honeycomb" aria-hidden="true">
                <img class="honeycombs" :src="honeycomb" alt="">
            </div>

            <div class="bullets" aria-hidden="true">
                <div class="bullet-left"><img :src="bulletLeft" alt=""></div>
                <div class="bullet-center"><img :src="bulletCenter" alt=""></div>
                <div class="bullet-right"><img :src="bulletRight" alt=""></div>
            </div>

            <div class="intro intro-title">
                <h1 id="hero-title" class="title">Snipe<span class="visually-hidden"> NFTs like a pro</span></h1>
            </div>

            <div class="intro intro-logo" aria-hidden="true">
                <img class="logo" :src="LogoImg" alt="">
            </div>

            <div class="intro intro-character">
                <div class="character">
                    <div class="character__glow"></div>
                    <img class="character__img" :src="character"
                        alt="MetaSniper character: a cyber hunter in a horned helmet with a glowing neon ring" width="894"
                        height="934">
                </div>
            </div>

            <div class="intro intro-left">
                <div class="info info-left">
                    <p class="info__text">Explore digital collectibles with fast NFT sniping and minting tools</p>
                    <BtnRed to="/mintToken" text="Start hunting" class="info__button" />
                </div>
            </div>

            <div class="intro intro-right">
                <p class="info info-right" aria-hidden="true">Like a pro</p>
                <SocialLinks class="info socials-list" variant="hero" />
            </div>

            <div class="card-container-1"><NftCard :card="heroCards.hooded" blurred /></div>
            <div class="card-container-2"><NftCard :card="heroCards.mask" blurred /></div>

            <div class="info-2">
                <h2 class="visually-hidden">NFT management tool</h2>
                <span class="title-red" aria-hidden="true">NFT</span>
                <div class="small-title-container">
                    <span class="small-title" aria-hidden="true">Management tool</span>
                    <p class="small-text">Mint, search and manage NFTs across multiple wallets. Track ownership and
                        filter your collections in one place.</p>
                </div>
            </div>

            <div class="card-container-3"><NftCard :card="heroCards.babyShiba" interactive /></div>
            <div class="card-container-4"><NftCard :card="heroCards.darkApe" interactive /></div>
        </div>
    </section>
</template>

<style lang="scss" scoped>
// One design pixel of the hero frame (1920×1128 desktop, 375×812 mobile)
@function hu($px) {
    @return calc(#{$px} * var(--hu));
}

// Horizontal position measured from the centre of the frame
@function hx($px, $frame: 1920) {
    @return calc(50% + #{$px - $frame * 0.5} * var(--hu));
}

.header {
    --hu: min(calc(100vw / 1920), calc(100vh / 1128));
    overflow: hidden;
    background-color: #000000;
    z-index: 2;

    @media only screen and (max-width: 850px) {
        --hu: min(calc(100vw / 375), calc(100vh / 812));
    }

    &__backdrop {
        position: absolute;
        inset: 0;
    }

    // "Background lines" of slide s2 (revealed when the grey background shrinks)
    &__lines {
        position: absolute;
        top: 5.81rem;
        left: 3.07%;
        width: 90.94%;
        height: auto;

        @media only screen and (max-width: 850px) {
            top: 0;
            left: -47%;
            width: 185%;
        }
    }
}

// Red glow of slide s2 (same asset as the ToS page; its top/right edges must
// touch the viewport edges, the other two edges fade out inside the image).
.logo-blurred {
    position: absolute;
    top: 0;
    right: 0;
    width: 77rem;
    height: 77rem;
    filter: blur(5px);

    @media only screen and (max-width: 850px) {
        top: 0;
        right: 0;
        width: 110%;
        height: auto;
    }
}

.intro {
    position: absolute;
    inset: 0;
    pointer-events: none;
}

.intro-honeycomb {
    z-index: 2;
}

.intro-title {
    z-index: 4;
}

.intro-logo {
    z-index: 5;
}

.intro-character {
    z-index: 6;
}

.intro-left,
.intro-right {
    z-index: 7;
}

// ---------------------------------------------------------------- slide s1

.grey-background-container {
    position: absolute;
    top: -52vh;
    left: 0;
    width: 100%;
    height: 152vh;
    // Scaled to .45 by the scroll timeline: the full-screen hero background
    // becomes the dark card behind the character on slide s2.
    transform-origin: 46.3% 0;
    z-index: 1;

    @media only screen and (max-width: 850px) {
        top: calc(#{hu(556)} - 82vh);
        left: hx(-132, 375);
        width: hu(640);
        height: calc(182vh - #{hu(556)});
        transform-origin: 50% 0;
    }
}

.grey-background {
    width: 100%;
    height: 100%;
    background: linear-gradient(180deg, #141414 34%, #000000 100%);
    border-radius: 6rem;

    @media only screen and (max-width: 850px) {
        background: linear-gradient(180deg, #141414 12%, #000000 100%);
        border-radius: hu(44);
    }
}

.honeycombs {
    position: absolute;
    top: hu(-10);
    left: hx(379);
    width: hu(1161);
    height: auto;

    @media only screen and (max-width: 850px) {
        top: hu(176);
        left: hx(-42, 375);
        width: hu(460);
        opacity: .7;
    }
}

.bullets {
    position: absolute;
    inset: 0;
    z-index: 3;
    pointer-events: none;

    img {
        display: block;
        height: auto;
        flex-shrink: 0;
    }
}

// The trajectory containers grow from their start point (afterLoad() in
// Index.vue animates their height/width from 0); the image is pinned to the
// growing edge, so the bullet head travels along its path.
.bullet-left,
.bullet-right {
    position: absolute;
    bottom: 0;
    overflow: hidden;
}

.bullet-left {
    left: 0;
    width: hu(68);
    height: hu(876);

    img {
        width: hu(68);
    }

    @media only screen and (max-width: 850px) {
        left: hu(-23);
        width: hu(41);
        height: calc(100% - #{hu(420)});

        img {
            width: hu(41);
        }
    }
}

.bullet-right {
    right: 0;
    width: hu(79);
    height: hu(1005);

    img {
        width: hu(79);
    }

    @media only screen and (max-width: 850px) {
        right: auto;
        left: hu(356);
        width: hu(47);
        height: calc(100% - #{hu(265)});

        img {
            width: hu(47);
        }
    }
}

.bullet-center {
    position: absolute;
    left: 0;
    bottom: hu(146);
    display: flex;
    justify-content: flex-end;
    width: hu(1621);
    height: hu(84);
    overflow: hidden;

    img {
        width: hu(1621);
    }

    @media only screen and (max-width: 850px) {
        display: none;
    }
}

.title {
    position: absolute;
    top: hu(123);
    left: 0;
    width: 100%;
    font-family: BasementGrotesque;
    font-weight: 800;
    font-size: hu(432.28);
    line-height: 1.2;
    text-align: center;
    text-transform: uppercase;
    color: var(--color-white);
    pointer-events: auto;

    @media only screen and (max-width: 850px) {
        top: hu(92);
        font-size: hu(98.26);
    }
}

// The ring frames the character's head. Like the character, it is anchored to
// the bottom (Figma: top 396 + 502 = 230px above the frame's bottom edge), so the
// two stay together when the viewport is taller than the 1920×1128 frame.
.logo {
    position: absolute;
    bottom: hu(230);
    left: hx(695);
    width: hu(502);
    height: hu(502);

    @media only screen and (max-width: 850px) {
        top: hu(441);
        bottom: auto;
        left: hx(57, 375);
        width: hu(243);
        height: hu(243);
    }
}

.character {
    position: absolute;
    bottom: 0;
    left: hx(500);
    width: hu(894);

    @media only screen and (max-width: 850px) {
        top: hu(365);
        bottom: auto;
        left: hx(-48, 375);
        width: hu(461);
    }

    &__img {
        position: relative;
        width: 100%;
        height: auto;
    }

    &__glow {
        position: absolute;
        top: 37%;
        left: 30%;
        width: 33%;
        height: 60%;
        border-radius: 50%;
        background: radial-gradient(closest-side, rgba(217, 217, 217, .22), rgba(217, 217, 217, 0));
        transform: rotate(-6.3deg);

        @media only screen and (max-width: 850px) {
            background: radial-gradient(closest-side, rgba(255, 0, 81, .35), rgba(255, 0, 81, 0));
        }
    }
}

.info {
    pointer-events: auto;
}

.info-left {
    position: absolute;
    top: hu(628);
    left: hx(225);
    width: hu(391);

    @media only screen and (max-width: 850px) {
        top: hu(263);
        left: hu(16);
        width: hu(343);
    }

    .info__text {
        font-weight: 500;
        font-size: hu(20);
        line-height: 1.2;

        @media only screen and (max-width: 850px) {
            font-size: hu(14);
        }
    }

    .info__button {
        margin-top: hu(60);

        @media only screen and (max-width: 850px) {
            margin-top: hu(24);
        }
    }
}

.info-right {
    position: absolute;
    top: hu(613);
    left: hx(1237);
    font-family: BasementGrotesque;
    font-weight: 800;
    font-size: hu(64);
    line-height: 1.2;
    letter-spacing: .1em;
    text-transform: uppercase;
    white-space: nowrap;

    @media only screen and (max-width: 850px) {
        top: hu(210);
        left: auto;
        right: hu(20);
        font-size: hu(24.12);
    }
}

.socials-list {
    position: absolute;
    top: hu(727);
    left: hx(1237);

    @media only screen and (max-width: 850px) {
        top: hu(711);
        left: hx(61, 375);
    }
}

// ---------------------------------------------------------------- slide s2
// (positions measured on the 1920×1000 frame, hence rem units)

.info-2 {
    position: absolute;
    inset: 0;
    z-index: 8;
    pointer-events: none;
}

.title-red {
    position: absolute;
    top: 31.9rem;
    left: calc(50% - 59.3rem);
    font-family: BasementGrotesque;
    font-weight: 800;
    font-size: 19.2rem;
    line-height: 1.2;
    text-transform: uppercase;
    color: var(--color-red);

    @media only screen and (max-width: 850px) {
        top: hu(201);
        left: hu(15);
        font-size: hu(149.78);
    }
}

.small-title-container {
    position: absolute;
    top: 34.4rem;
    left: calc(50% - 11.2rem);
    width: 65.5rem;

    @media only screen and (max-width: 850px) {
        top: hu(375);
        left: hu(15);
        width: hu(344);
    }
}

.small-title {
    display: block;
    font-family: BasementGrotesque;
    font-weight: 800;
    font-size: 7.57rem;
    line-height: 1.22;
    text-transform: uppercase;

    @media only screen and (max-width: 850px) {
        font-size: hu(28.59);
        white-space: nowrap;
    }
}

.small-text {
    position: absolute;
    top: 10.7rem;
    left: 25.6rem;
    width: 39.2rem;
    font-weight: 500;
    font-size: 1.71rem;
    line-height: 1.2;
    letter-spacing: -0.02em;

    @media only screen and (max-width: 850px) {
        position: static;
        width: auto;
        margin-top: hu(24);
        font-size: hu(14);
    }
}

[class^='card-container'] {
    position: absolute;
    pointer-events: auto;
}

// The two small cards sit under the grey hero background: their timeline
// offset (80vh / 120vh) is not always enough to keep them off-screen, so the
// shrinking background reveals them instead.
.card-container-1 {
    --card-width: 10.77rem;
    top: 7.35rem;
    left: calc(50% - 51.3rem);
    z-index: 0;

    @media only screen and (max-width: 850px) {
        --card-width: #{hu(82)};
        top: hu(157);
        left: hu(16);
    }
}

.card-container-2 {
    --card-width: 10.77rem;
    top: 71.4rem;
    left: calc(50% + 50.85rem);
    z-index: 0;

    @media only screen and (max-width: 850px) {
        --card-width: #{hu(57)};
        top: hu(386);
        left: hu(301);
    }
}

.card-container-3 {
    --card-width: 38.7rem;
    top: -29rem;
    left: calc(50% + 61.54rem);
    z-index: 9;

    @media only screen and (max-width: 850px) {
        --card-width: #{hu(220)};
        top: hu(-123);
        left: hu(271);
    }
}

.card-container-4 {
    --card-width: 23.7rem;
    top: 43.7rem;
    left: calc(50% - 75.9rem);
    z-index: 9;

    @media only screen and (max-width: 850px) {
        display: none;
    }
}
</style>
