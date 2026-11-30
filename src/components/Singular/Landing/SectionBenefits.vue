<script setup lang="ts">
// Landing slide s7: four staggered benefit cards with 3D objects.
// The desktop scroll animation for these cards lives in pages/Index.vue (timeline2: .section-benefits
// .card-1 / .card-2 slide in from the left, .card-3 / .card-4 from the right),
// so the cards are rendered in reading order with those classes.
import { benefits } from '@/data/landing';
import { splitHighlight } from '@/utils/highlight';
import LogoImg from '@/assets/svg/Logo.svg';
import dividerHorizontal from '@/assets/svg/App/divider-horizontal.svg';
import backgroundLines from '@/assets/svg/bg.svg';

// visual order: left-top, right-top, left-bottom, right-bottom
const cardClasses = ['card-1', 'card-3', 'card-2', 'card-4'];
</script>

<template>
    <section class="section-benefits" aria-labelledby="benefits-title">
        <h2 id="benefits-title" class="visually-hidden">Why MetaSniper</h2>
        <div class="section-benefits__decor" aria-hidden="true">
            <div class="section-benefits__glow"></div>
            <img class="section-benefits__lines section-benefits__lines--1" :src="backgroundLines" alt="">
            <img class="section-benefits__lines section-benefits__lines--2" :src="backgroundLines" alt="">
        </div>

        <ul class="section-benefits__grid">
            <li v-for="(item, index) in benefits" :key="item.title" class="benefit" :class="cardClasses[index]">
                <img class="benefit__logo" :src="LogoImg" alt="" aria-hidden="true">
                <article class="benefit__card">
                    <div class="benefit__content">
                        <h3 class="benefit__title">
                            <span v-for="(segment, i) in splitHighlight(item.title)" :key="i"
                                :class="{ red: segment.highlight }">{{ segment.text }}</span>
                        </h3>
                        <p class="benefit__text">{{ item.text }}</p>
                    </div>
                    <img class="benefit__image" :src="item.image" :alt="item.imageAlt" loading="lazy" width="296"
                        height="296">
                    <router-link :to="item.to" class="benefit__explore">
                        <span>Explore<span class="visually-hidden">: {{ item.title.replace(/\*/g, '') }}</span></span>
                        <img :src="dividerHorizontal" alt="" aria-hidden="true">
                    </router-link>
                </article>
            </li>
        </ul>
        <p class="section-benefits__note">Features of the original MetaSniper app.</p>
    </section>
</template>

<style lang="scss" scoped>
.section-benefits {
    position: relative;
    z-index: 10;
    width: 100%;
    overflow: hidden;
    padding: 16.24rem 0 6.6rem;
    background: linear-gradient(180deg, #000000 0%, #0B0B0B 100%);

    @media only screen and (max-width: 850px) {
        padding: 100px 0 60px;
    }

    &__decor {
        position: absolute;
        inset: 0;
        pointer-events: none;
    }

    &__glow {
        position: absolute;
        top: 50.85rem;
        left: -13.4rem;
        width: 86.3rem;
        height: 86.3rem;
        border-radius: 50%;
        background: radial-gradient(closest-side, rgba(255, 0, 81, .2), rgba(255, 0, 81, 0));

        @media only screen and (max-width: 850px) {
            top: 0;
            left: -60%;
            width: 160%;
            height: 50%;
        }
    }

    &__lines {
        position: absolute;
        width: 149.2rem;
        height: auto;

        &--1 {
            top: 4.8rem;
            left: -2.3rem;
        }

        &--2 {
            top: 86.5rem;
            left: 18.9rem;
        }

        @media only screen and (max-width: 850px) {
            width: 200%;

            &--1 {
                top: 0;
                left: -50%;
            }

            &--2 {
                top: 50%;
                left: -40%;
            }
        }
    }

    &__grid {
        position: relative;
        display: grid;
        grid-template-columns: repeat(2, 51.54rem);
        justify-content: center;
        column-gap: 1.71rem;
        row-gap: 1.71rem;
        padding-bottom: 10.85rem;

        @media only screen and (max-width: 850px) {
            padding-bottom: 0;
            grid-template-columns: 1fr;
            row-gap: 32px;
            width: calc(100% - 32px);
            max-width: 420px;
            margin: 0 auto;
        }
    }

    &__note {
        position: relative;
        width: 104.79rem;
        margin: 3rem auto 0;
        font-size: max(12px, 1.2rem);
        color: var(--color-muted);
        text-align: center;

        @media only screen and (max-width: 850px) {
            width: calc(100% - 32px);
            max-width: 420px;
            margin-top: 32px;
            text-align: left;
        }
    }
}

.benefit {
    position: relative;
    padding-top: 2.4rem;

    // Right column sits 127px lower in the design. `top` (not a transform)
    // because the scroll timeline animates the cards' x transform.
    &:nth-child(even) {
        top: 10.85rem;

        @media only screen and (max-width: 850px) {
            top: 0;
        }
    }

    @media only screen and (max-width: 850px) {
        padding-top: 22px;
    }

    &__logo {
        position: absolute;
        top: 0;
        right: 0;
        z-index: 1;
        width: 5.2rem;
        height: 5.2rem;
        transform: rotate(12.3deg);
        transition: transform .5s;

        @media only screen and (max-width: 850px) {
            right: -8px;
            width: 44px;
            height: 44px;
        }
    }

    &__card {
        position: relative;
        display: flex;
        flex-direction: column;
        width: 48.97rem;
        height: 63.76rem;
        padding: 8.55rem 4rem 5.13rem;
        background-color: rgba(20, 20, 20, .6);
        border-radius: 15px;
        transition: background-color .4s, box-shadow .4s;

        @media only screen and (max-width: 850px) {
            width: 100%;
            height: auto;
            padding: 40px 22px 26px;
            border-radius: 10px;
        }
    }

    &:hover &__card {
        background-color: rgba(28, 28, 28, .75);
        box-shadow: 0 0 4rem rgba(255, 0, 81, .12);
    }

    &:hover &__logo {
        transform: rotate(57.3deg);
    }

    &:hover &__image {
        transform: scale(1.06) rotate(-4deg);
    }

    &__content {
        display: flex;
        flex-direction: column;
        gap: 2.73rem;

        @media only screen and (max-width: 850px) {
            gap: 18px;
        }
    }

    &__title {
        max-width: 37.5rem;
        font-family: BasementGrotesque;
        font-weight: 800;
        font-size: 3.42rem;
        line-height: 1.2;
        letter-spacing: -0.04em;

        @media only screen and (max-width: 850px) {
            max-width: 240px;
            font-size: 24px;
        }
    }

    &__text {
        max-width: 40.3rem;
        font-weight: 500;
        font-size: 1.71rem;
        line-height: 1.2;

        @media only screen and (max-width: 850px) {
            font-size: 14px;
            line-height: 1.35;
        }
    }

    &__image {
        position: absolute;
        top: 28.46rem;
        left: calc(50% - 12.65rem);
        width: 25.3rem;
        height: 25.3rem;
        transition: transform .6s;

        @media only screen and (max-width: 850px) {
            position: static;
            align-self: center;
            width: 150px;
            height: 150px;
            margin: 26px 0 30px;
        }
    }

    &__explore {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-top: auto;
        font-weight: 600;
        font-size: 1.71rem;
        line-height: 1.2;
        letter-spacing: -0.04em;
        color: var(--color-red);

        img {
            width: 3.25rem;
            height: auto;
            transition: transform .4s;
        }

        &:hover img,
        &:focus-visible img {
            transform: translateX(1.2rem);
        }

        @media only screen and (max-width: 850px) {
            font-size: 16px;

            img {
                width: 26px;
            }
        }
    }
}
</style>
