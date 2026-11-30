<script setup lang="ts">
// Small dismissible note that this is a restored portfolio demo, shown on every
// page after the preloader until the visitor closes it (for the session).
import { ref } from 'vue';
import { storeToRefs } from 'pinia';
import { useRoute } from 'vue-router';
import { useBaseStore } from '@/stores';

const DISMISSED_KEY = 'metasnipers-demo-notice-dismissed';

const readDismissed = (): boolean => {
    try {
        return sessionStorage.getItem(DISMISSED_KEY) === '1';
    } catch {
        return false;
    }
};

const route = useRoute();
const { preloaderVisible } = storeToRefs(useBaseStore());
const dismissed = ref(readDismissed());

const dismiss = (): void => {
    dismissed.value = true;
    try {
        sessionStorage.setItem(DISMISSED_KEY, '1');
    } catch {
        // storage blocked: the notice just comes back on the next visit
    }
};
</script>

<template>
    <Transition name="demo-notice">
        <aside v-if="!dismissed && !preloaderVisible" class="demo-notice" aria-labelledby="demo-notice-title">
            <p id="demo-notice-title" class="demo-notice__label">Portfolio demo</p>
            <p class="demo-notice__text">
                A restored version of the 2023 MetaSniper website. The service is no longer active, so purchases use a
                demo wallet. Prices are only examples.
            </p>
            <router-link v-if="route.name !== 'mintToken'" to="/mintToken" class="demo-notice__link">
                Try the token demo
            </router-link>
            <button type="button" class="demo-notice__close" aria-label="Close the demo notice" @click="dismiss">
                <svg width="12" height="12" viewBox="0 0 18 18" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
                    <path d="M1 1L17 17M17 1L1 17" stroke="currentColor" stroke-width="2.5" />
                </svg>
            </button>
        </aside>
    </Transition>
</template>

<style lang="scss" scoped>
.demo-notice {
    position: fixed;
    left: 2.5rem;
    bottom: 2.5rem;
    z-index: 950;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: .6rem;
    width: max(300px, 38rem);
    padding: 1.4rem 4.6rem 1.5rem 1.6rem;
    font-size: max(12px, 1.3rem);
    line-height: 1.45;
    color: #C9CDD2;
    background-color: rgba(14, 14, 16, .94);
    border: 1px solid #2A2A2A;
    border-left: .35rem solid var(--color-red);
    border-radius: 1rem;
    box-shadow: 0 1rem 3rem rgba(0, 0, 0, .6);

    @media only screen and (max-width: 850px) {
        left: 12px;
        right: 12px;
        bottom: 12px;
        width: auto;
        gap: 4px;
        padding: 10px 44px 11px 12px;
        font-size: 12.5px;
        border-left-width: 3px;
        border-radius: 10px;
    }

    &__label {
        font-size: max(10px, 1rem);
        font-weight: 600;
        letter-spacing: .08em;
        text-transform: uppercase;
        color: var(--color-red);
    }

    &__link {
        font-weight: 600;
        color: var(--color-white);
        text-decoration: underline;
        text-decoration-color: var(--color-red);
        text-underline-offset: 3px;
        transition: color .3s;

        &:hover,
        &:focus-visible {
            color: var(--color-red);
        }
    }

    &__close {
        position: absolute;
        top: .8rem;
        right: .8rem;
        @include flex-center;
        width: max(30px, 3.2rem);
        height: max(30px, 3.2rem);
        color: #9A9A9A;
        border-radius: 50%;
        transition: color .3s, background-color .3s;

        &:hover,
        &:focus-visible {
            color: var(--color-white);
            background-color: rgba(255, 255, 255, .08);
        }

        @media only screen and (max-width: 850px) {
            top: 6px;
            right: 6px;
            width: 34px;
            height: 34px;
        }
    }
}

.demo-notice-enter-active,
.demo-notice-leave-active {
    transition: opacity .4s, transform .4s;
}

.demo-notice-enter-from,
.demo-notice-leave-to {
    opacity: 0;
    transform: translateY(1.5rem);
}
</style>
