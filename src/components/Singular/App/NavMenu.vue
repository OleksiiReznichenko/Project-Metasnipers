<script setup lang="ts">
// Mobile navigation overlay (Figma "Mobile navigation", opened state).
// Visibility is driven by the original base store
// (mobileNavMenuOpenedIndicator / closeMobileNavMenu).
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import { storeToRefs } from 'pinia';
import { useBaseStore } from '@/stores';
import { headerLinks, useNavigation } from '@/composables/useNavigation';
import { MOBILE_LAYOUT_QUERY } from '@/utils/media';
import { lockScroll, unlockScroll } from '@/utils/scroll';
import BtnRed from '@/components/Reusable/Button/BtnRed.vue';

const baseStore = useBaseStore();
const { mobileNavMenuOpenedIndicator } = storeToRefs(baseStore);
const { runAction } = useNavigation();
const menu = ref<HTMLElement | null>(null);
const mobileLayout = window.matchMedia(MOBILE_LAYOUT_QUERY);

const onKeydown = (e: KeyboardEvent): void => {
    if (e.key !== 'Escape') return;
    baseStore.closeMobileNavMenu();
    document.querySelector<HTMLElement>('.app-nav__burger')?.focus();
};

// The menu only exists in the mobile layout: leaving it (rotating a tablet,
// resizing a window) must not leave the page locked behind a hidden menu.
const onLayoutChange = (e: MediaQueryListEvent): void => {
    if (!e.matches) baseStore.closeMobileNavMenu();
};

watch(mobileNavMenuOpenedIndicator, async (open) => {
    if (open) lockScroll('nav-menu');
    else unlockScroll('nav-menu');
    // the page behind the full-screen menu must not be reachable with Tab
    document.getElementById('main-content')?.toggleAttribute('inert', open);

    if (open) {
        document.addEventListener('keydown', onKeydown);
        await nextTick();
        menu.value?.querySelector<HTMLElement>('a, button')?.focus();
    } else {
        document.removeEventListener('keydown', onKeydown);
    }
});

onMounted(() => {
    mobileLayout.addEventListener('change', onLayoutChange);
});

onUnmounted(() => {
    mobileLayout.removeEventListener('change', onLayoutChange);
    document.removeEventListener('keydown', onKeydown);
    unlockScroll('nav-menu');
});
</script>

<template>
    <div id="nav-menu" ref="menu" class="nav-menu mobile" :class="{ closed: !mobileNavMenuOpenedIndicator }">
        <nav class="nav-menu__nav" aria-label="Mobile">
            <ul class="nav-menu__list">
                <li v-for="item in headerLinks" :key="item.label">
                    <router-link v-if="item.to" :to="item.to" class="nav-menu__link"
                        @click="baseStore.closeMobileNavMenu()">{{ item.label }}</router-link>
                    <button v-else type="button" class="nav-menu__link" @click="runAction(item)">{{ item.label }}</button>
                </li>
            </ul>
            <BtnRed to="/mintToken" text="Start" size="small" @click="baseStore.closeMobileNavMenu()" />
        </nav>
    </div>
</template>

<style lang="scss" scoped>
.nav-menu {
    position: fixed;
    top: 52px;
    left: 0;
    width: 100%;
    height: calc(var(--app-height) - 52px);
    z-index: 999;
    @include flex-center;
    padding-bottom: 15vh;
    background-color: #000000;
    transition: opacity .3s, visibility .3s;

    &__nav {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 40px;
    }

    &__list {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 24px;
    }

    &__link {
        font-family: BasementGrotesque;
        font-weight: 800;
        font-size: 24px;
        line-height: 1;
        text-transform: uppercase;
        color: var(--color-white);
        transition: color .3s, text-shadow .3s;

        &:hover,
        &:focus-visible,
        &.router-link-exact-active {
            color: var(--color-red);
            text-shadow: 0 0 13px rgba(255, 0, 81, .45);
        }
    }
}
</style>
