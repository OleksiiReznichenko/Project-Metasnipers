<script setup lang="ts">
// Pinned "camera" scene of the landing page — Figma slides s3 … s6.1:
// tablet (desktop app & extension) → robot (ETH minting bot) → laptop with
// analytics (blockchain integrations) → laptop with rarity grid (snipe smarter).
//
// The scroll timeline in pages/Index.vue drives every element here through
// these class names: .block-bullets, .background, .background-transition, .aim, .tablet,
// .tablet-normal, .tablet-blurred, .robot, .robot-normal, .robot-blurred,
// .laptop1, .laptop2, .section-tablet, .section-robot, .section-laptop-1,
// .section-laptop-2 and their .info / .topics / .bullet-container children.
// CSS positions below are the "resting" positions of each slide in Figma, so
// the original timeline offsets bring every element into its designed place.
import BtnRed from '@/components/Reusable/Button/BtnRed.vue';
import TopicList from '@/components/Singular/Landing/TopicList.vue';
import { blockchainText, laptopTopics, robotTopics, tabletTopics } from '@/data/landing';
import scene from '@/assets/img/Landing/scene.webp';
import sceneFloor from '@/assets/img/Landing/scene-floor.webp';
import sceneLine from '@/assets/svg/Landing/bullet-center.svg';
import aim from '@/assets/svg/Landing/aim.svg';
import tablet from '@/assets/img/Landing/tablet.webp';
import tabletBlurred from '@/assets/img/Landing/tablet-blurred.webp';
import robot from '@/assets/img/Landing/robot.webp';
import robotBlurred from '@/assets/img/Landing/robot-blurred.webp';
import laptopTable from '@/assets/img/Landing/laptop-table.webp';
import laptopNft from '@/assets/img/Landing/laptop-nft.webp';
import dividerVertical from '@/assets/svg/App/divider-vertical.svg';
</script>

<template>
    <section class="block-bullets section-abs" aria-label="MetaSniper features">
        <div class="background" aria-hidden="true">
            <img class="background__scene" :src="scene" alt="">
            <div class="background__glow"></div>
            <div class="background-transition">
                <img class="background__line background__line--1" :src="sceneLine" alt="">
                <img class="background__line background__line--2" :src="sceneLine" alt="">
                <img class="background__floor" :src="sceneFloor" alt="">
            </div>
        </div>

        <div class="tablet">
            <img class="tablet-blurred" :src="tabletBlurred" alt="" aria-hidden="true">
            <img class="tablet-normal" :src="tablet" alt="MetaSniper desktop app on a tablet showing the ETH task list">
        </div>
        <div class="robot">
            <img class="robot-blurred" :src="robotBlurred" alt="" aria-hidden="true">
            <img class="robot-normal" :src="robot" alt="Black robot with glowing red eyes, the ETH minting bot">
        </div>
        <div class="laptop1">
            <img :src="laptopTable" alt="Laptop showing MetaSniper portfolio analytics across wallets and marketplaces">
        </div>
        <div class="laptop2">
            <img :src="laptopNft" alt="Laptop showing an OpenSea collection with MetaSniper rarity ranks">
        </div>

        <img class="aim" :src="aim" alt="" aria-hidden="true">

        <div class="section-tablet">
            <div class="info">
                <h2 class="info__title">Desktop app and extension</h2>
                <BtnRed to="/mintToken" text="Start hunting" class="info__button" />
            </div>
            <TopicList class="topics" :topics="tabletTopics" />
            <div class="bullet-container" aria-hidden="true">
                <img class="bullet-container__bullet" :src="dividerVertical" alt="">
            </div>
        </div>

        <div class="section-robot">
            <h2 class="info">
                <span class="info__eth">ETH</span>
                <span class="info__sub">Minting bot</span>
            </h2>
            <TopicList class="topics" :topics="robotTopics" />
        </div>

        <div class="section-laptop-1">
            <div class="info">
                <h2 class="info__title"><span class="red">Blockchain</span> integrations</h2>
                <p class="info__text">{{ blockchainText }}</p>
            </div>
        </div>

        <div class="section-laptop-2">
            <div class="info">
                <h2 class="info__title">Snipe <span class="red">smarter,</span> <span class="info__nowrap">not harder</span></h2>
                <BtnRed to="/mintToken" text="Start hunting" class="info__button" />
            </div>
            <TopicList class="topics" :topics="laptopTopics" />
        </div>
    </section>
</template>

<style lang="scss" scoped>
// Mobile frames are 375×812; --mu is one design pixel there.
@function mu($px) {
    @return calc(#{$px} * var(--mu));
}

// Desktop vertical positions are measured from the middle of the 1000px
// Figma frame, so the composition stays centred on any viewport height.
// (1rem = 11.7 design px; multiplying by 1/11.7 avoids Sass `/` division.)
@function vy($px) {
    @return calc(50vh + #{($px - 500) * 0.08547}rem);
}

.block-bullets {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100vh;
    overflow: hidden;
    z-index: 3;
    background-color: #000000;

    @media only screen and (max-width: 850px) {
        --mu: min(calc(100vw / 375), calc(100vh / 812));
    }

    img {
        display: block;
    }
}

// ---------------------------------------------------------------- background
// One large scene that the timeline pans across (parallax "camera").

.background {
    position: absolute;
    top: 0;
    left: 0;
    width: 210vw;
    aspect-ratio: 16 / 9;
    z-index: 0;

    &__scene {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }

    &__glow {
        position: absolute;
        top: 24.5%;
        left: 45.6%;
        width: 13.2%;
        aspect-ratio: 1;
        border-radius: 50%;
        background: radial-gradient(closest-side, rgba(255, 0, 81, .2), rgba(255, 0, 81, 0));
        transform: scale(2.2);
    }

    &__floor {
        position: absolute;
        left: 0;
        bottom: 0;
        width: 100%;
        height: auto;
    }

    // Red bullet trajectories lying on the floor of the scene
    &__line {
        position: absolute;
        width: 40%;
        height: auto;
        transform-origin: 0 0;
        filter: blur(.25vw);
        opacity: .9;

        &--1 {
            top: 75%;
            left: 39%;
            transform: rotate(-7.3deg);
        }

        &--2 {
            top: 66%;
            left: 92%;
            transform: rotate(-172.7deg);
        }
    }
}

.background-transition {
    position: absolute;
    inset: 0;
}

// ---------------------------------------------------------------- devices

.tablet,
.robot,
.laptop1,
.laptop2 {
    position: absolute;
    pointer-events: none;

    img {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: contain;
    }
}

// Figma s3: tablet centred at (968, 510), rotated bounding box 882×754
.tablet {
    top: calc(51vh - 32.2rem);
    left: calc(50.4vw - 37.7rem);
    width: 75.4rem;
    height: 64.4rem;
    z-index: 3;

    @media only screen and (max-width: 850px) {
        top: mu(274);
        left: calc(50% - #{mu(176)});
        width: mu(345);
        height: mu(295);
    }
}

// Figma s4: robot box (404, -144) 1148×1736
.robot {
    top: calc(72.4vh - 74.2rem);
    left: calc(50.94vw - 49.06rem);
    width: 98.1rem;
    height: 148.4rem;
    z-index: 2;

    @media only screen and (max-width: 850px) {
        top: mu(237);
        left: calc(50% - #{mu(230)});
        width: mu(460);
        height: mu(695);
    }
}

// Figma s5: laptop box (876, 75) 926×886
.laptop1 {
    top: calc(51.8vh - 37.86rem);
    left: calc(69.74vw - 39.57rem);
    width: 79.1rem;
    height: 75.7rem;
    z-index: 3;

    @media only screen and (max-width: 850px) {
        top: mu(330);
        left: mu(-15);
        width: mu(392);
        height: mu(375);
    }
}

// Figma s6: laptop box (504, 78) 851×872
.laptop2 {
    top: calc(51.4vh - 37.26rem);
    left: calc(48.4vw - 36.37rem);
    width: 72.7rem;
    height: 74.5rem;
    z-index: 3;

    @media only screen and (max-width: 850px) {
        top: mu(273);
        left: mu(19);
        width: mu(338);
        height: mu(346);
    }
}

// Figma s3/s4: crosshair 750×750 centred at (959, 513)
.aim {
    position: absolute;
    top: calc(51.3vh - 32.05rem);
    left: calc(49.95vw - 32.05rem);
    width: 64.1rem;
    height: 64.1rem;
    z-index: 4;
    pointer-events: none;

    @media only screen and (max-width: 850px) {
        top: mu(250);
        left: calc(50% - #{mu(152)});
        width: mu(313);
        height: mu(313);
    }
}

// ---------------------------------------------------------------- text layers

.section-tablet,
.section-robot,
.section-laptop-1,
.section-laptop-2 {
    position: absolute;
    inset: 0;
    z-index: 5;
    pointer-events: none;

    .info,
    .topics {
        pointer-events: auto;
    }
}

.info__title {
    font-family: BasementGrotesque;
    font-weight: 800;
    font-size: 6.15rem;
    line-height: 1.2;
    text-transform: uppercase;

    @media only screen and (max-width: 850px) {
        font-size: mu(28);
    }
}

.info__button {
    margin-top: 8.55rem;

    @media only screen and (max-width: 850px) {
        margin-top: mu(24);
    }
}

.topics {
    position: absolute;
    top: vy(0);

    @media only screen and (max-width: 850px) {
        top: mu(652);
        left: mu(16);
        right: auto;
    }
}

// s3: "Desktop app and extension"
.section-tablet {
    .info {
        position: absolute;
        top: vy(358);
        left: 6.5rem;
        width: 41.4rem;

        @media only screen and (max-width: 850px) {
            top: mu(92);
            left: mu(16);
            width: mu(303);
        }
    }

    .info__title {
        font-size: 6.19rem;

        @media only screen and (max-width: 850px) {
            font-size: mu(28);
        }
    }

    .topics {
        right: 4.36rem;

        @media only screen and (max-width: 850px) {
            right: auto;
        }
    }
}

.bullet-container {
    position: absolute;
    top: vy(698);
    right: 43rem;
    width: 12.8rem;
    height: 12.8rem;
    border: 2px solid var(--color-red);
    border-radius: 50%;

    @media only screen and (max-width: 850px) {
        top: mu(506);
        right: mu(16);
        width: mu(42);
        height: mu(42);
        border-width: 1px;
        border-color: rgba(255, 0, 81, .56);
    }

    &__bullet {
        position: absolute;
        top: 3.5rem;
        left: calc(50% - .26rem);
        width: .52rem;
        height: 5.9rem;
        animation: scroll-hint 2s ease-in-out infinite;

        @media only screen and (max-width: 850px) {
            top: mu(9);
            left: calc(50% - #{mu(1.2)});
            width: mu(2.4);
            height: mu(22);
        }
    }
}

@keyframes scroll-hint {
    0% {
        opacity: 0;
        transform: translateY(-40%);
    }

    30%,
    60% {
        opacity: 1;
    }

    100% {
        opacity: 0;
        transform: translateY(35%);
    }
}

// s4: "ETH minting bot"
.section-robot {
    .info {
        position: absolute;
        top: vy(267);
        right: 5.9rem;
        width: 49.06rem;
        font-family: BasementGrotesque;
        font-weight: 800;
        text-transform: uppercase;
        line-height: 1.2;

        @media only screen and (max-width: 850px) {
            top: mu(92);
            right: auto;
            left: calc(50% - #{mu(112)});
            width: mu(224);
            text-align: center;
        }
    }

    .info__eth {
        display: block;
        font-size: 21.74rem;
        color: var(--color-red);

        @media only screen and (max-width: 850px) {
            font-size: mu(99);
        }
    }

    .info__sub {
        display: block;
        margin: -3.93rem 0 0 .77rem;
        font-size: 6.15rem;

        @media only screen and (max-width: 850px) {
            margin: mu(-14) 0 0;
            font-size: mu(28);
        }
    }

    .topics {
        left: 6.5rem;
        top: vy(5);

        @media only screen and (max-width: 850px) {
            top: mu(652);
            left: mu(16);
        }
    }
}

// s5: "Blockchain integrations"
.section-laptop-1 {
    .info {
        position: absolute;
        top: vy(330);
        left: 6.32rem;
        width: 60rem;

        @media only screen and (max-width: 850px) {
            top: mu(92);
            left: mu(16);
            width: mu(343);
        }
    }

    .info__title {
        max-width: 55rem;

        @media only screen and (max-width: 850px) {
            max-width: mu(260);
        }
    }

    .info__text {
        max-width: 49rem;
        margin-top: 2.56rem;
        font-weight: 500;
        font-size: 1.71rem;
        line-height: 1.2;

        @media only screen and (max-width: 850px) {
            max-width: none;
            margin-top: mu(26);
            font-size: mu(16);
            line-height: 1.35;
        }
    }
}

// s6: "Snipe smarter, not harder" (the design read "Huge profit little effort")
.section-laptop-2 {
    .info {
        position: absolute;
        top: vy(419);
        right: 5.64rem;
        width: 53.7rem;

        @media only screen and (max-width: 850px) {
            top: mu(92);
            left: mu(16);
            right: auto;
            width: mu(260);
        }
    }

    // the title breaks after "smarter," on every width
    .info__nowrap {
        white-space: nowrap;
    }

    .topics {
        left: 6.5rem;

        @media only screen and (max-width: 850px) {
            left: mu(16);
        }
    }
}
</style>
