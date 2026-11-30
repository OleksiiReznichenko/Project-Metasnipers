<script setup lang="ts">
// Fixed site header (Figma "Header" / "Mobile navigation" components).
import { storeToRefs } from 'pinia';
import { useBaseStore } from '@/stores';
import { headerLinks, useNavigation } from '@/composables/useNavigation';
import BtnRed from '@/components/Reusable/Button/BtnRed.vue';
import LogoImg from '@/assets/svg/Logo.svg';

const baseStore = useBaseStore();
const { mobileNavMenuOpenedIndicator } = storeToRefs(baseStore);
const { runAction } = useNavigation();

const skipToContent = (): void => {
    document.getElementById('main-content')?.focus();
};
</script>

<template>
    <header class="app-nav" :class="{ 'app-nav--open': mobileNavMenuOpenedIndicator }">
        <!-- focus is moved manually: a hash navigation would trigger App.vue's route watcher -->
        <a class="app-nav__skip" href="#main-content" @click.prevent="skipToContent">Skip to content</a>
        <div class="app-nav__inner">
            <button type="button" class="app-nav__burger mobile" aria-controls="nav-menu"
                :aria-expanded="mobileNavMenuOpenedIndicator"
                :aria-label="mobileNavMenuOpenedIndicator ? 'Close menu' : 'Open menu'"
                @click="baseStore.toggleMobileNavMenu()">
                <svg v-if="!mobileNavMenuOpenedIndicator" width="24" height="16" viewBox="0 0 24 16" aria-hidden="true"
                    xmlns="http://www.w3.org/2000/svg">
                    <path d="M0 1H24M0 8H24M0 15H24" stroke="currentColor" stroke-width="2" />
                </svg>
                <svg v-else width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
                    <path d="M1 1L17 17M17 1L1 17" stroke="#FCF8F2" stroke-width="2" />
                </svg>
            </button>

            <router-link to="/" class="app-nav__logo" aria-label="MetaSniper home">
                <img :src="LogoImg" alt="" width="26" height="26">
                <span>Metasniper</span>
            </router-link>

            <nav class="app-nav__nav desktop" aria-label="Main">
                <ul class="app-nav__list">
                    <li v-for="item in headerLinks" :key="item.label" class="app-nav__item">
                        <router-link v-if="item.to" :to="item.to" class="app-nav__link">{{ item.label }}</router-link>
                        <button v-else type="button" class="app-nav__link" @click="runAction(item)">{{ item.label }}</button>
                    </li>
                </ul>
                <BtnRed to="/mintToken" text="Start" size="small" class="app-nav__start" />
            </nav>
        </div>
    </header>
</template>

<style lang="scss" scoped>
.app-nav {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    z-index: 1000;
    padding: 1.71rem 6.84rem 2.56rem;
    background: linear-gradient(180deg, #000000 0%, rgba(0, 0, 0, 0) 100%);
    pointer-events: none;

    @media only screen and (max-width: 850px) {
        padding: 10px 16px;
        background: rgba(0, 0, 0, .3);
        backdrop-filter: blur(6px);
        transition: background-color .3s;

        &--open {
            background: #000000;
        }
    }

    // keyboard "skip to content" link, visible only when focused
    &__skip {
        position: absolute;
        top: -100px;
        left: 1.6rem;
        z-index: 2;
        padding: 1rem 1.6rem;
        font-weight: 600;
        color: var(--color-white);
        background-color: var(--color-red);
        border-radius: .6rem;
        pointer-events: auto;

        &:focus {
            top: 1rem;
        }

        @media only screen and (max-width: 850px) {
            padding: 10px 14px;
        }
    }

    &__inner {
        display: flex;
        align-items: center;
        justify-content: space-between;
        max-width: 1760px;
        margin: 0 auto;
        padding: .85rem 0;
        pointer-events: auto;

        @media only screen and (max-width: 850px) {
            justify-content: flex-start;
            gap: 15px;
            padding: 0;
        }
    }

    &__burger {
        @include flex-center;
        width: 32px;
        height: 32px;
        color: var(--color-white);
    }

    &__logo {
        display: flex;
        align-items: center;
        gap: 1.03rem;
        font-family: BasementGrotesque;
        font-weight: 800;
        font-size: 1.71rem;
        line-height: 1;
        text-transform: uppercase;
        transition: opacity .3s;

        img {
            width: 2.22rem;
            height: 2.22rem;
        }

        &:hover {
            opacity: .8;
        }

        @media only screen and (max-width: 850px) {
            gap: 10px;
            font-size: 16.3px;

            img {
                width: 21px;
                height: 21px;
            }
        }
    }

    &__nav {
        display: flex;
        align-items: center;
        gap: 3.33rem;
    }

    &__list {
        display: flex;
        align-items: center;
    }

    &__item {
        display: flex;
        align-items: center;

        // red dot separators between the links
        &+&::before {
            content: '';
            width: .43rem;
            height: .43rem;
            margin: 0 3.33rem;
            border-radius: 50%;
            background-color: var(--color-red);
        }
    }

    &__link {
        font-family: BasementGrotesque;
        font-weight: 800;
        font-size: 2.05rem;
        line-height: 1;
        text-transform: uppercase;
        color: var(--color-white);
        transition: color .3s, text-shadow .3s;

        &:hover,
        &:focus-visible {
            color: var(--color-red);
            text-shadow: 0 0 1.1rem rgba(255, 0, 81, .45), 0 0 6rem rgba(255, 0, 81, .8);
        }
    }
}
</style>
