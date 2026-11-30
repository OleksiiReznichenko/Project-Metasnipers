<script setup lang="ts">
import { onMounted, onUnmounted, watch } from 'vue';
import { RouterView, useRoute } from 'vue-router';
import { useBaseStore } from './stores';
import AppNav from '@/components/Singular/App/Nav.vue';
import NavMenu from '@/components/Singular/App/NavMenu.vue';
import Preloader from '@/components/Singular/App/Preloader.vue';
import TokenDialog from '@/components/Singular/App/TokenDialog.vue';
import AppToasts from '@/components/Singular/App/Toasts.vue';
import DemoNotice from '@/components/Singular/App/DemoNotice.vue';
import { runPageCleanups } from '@/composables/usePageAnimation';
import { jumpTo } from '@/utils/scroll';

const baseStore = useBaseStore();

const route = useRoute();

// IF TOUCHPAD DEVICE'S HEIGHT CHANGES - CHANGE BASE 100VH HEIGHT
const appHeight = (): void => {
    const doc = document.documentElement;
    doc.style.setProperty('--app-height', `${window.innerHeight}px`);
};

// ON WINDOW RESIZE
const onResize = (): void => {
  appHeight();
};

watch(route, () => {
  // CLOSE MOBILE MENU ON PAGE CHANGE
  baseStore.closeMobileNavMenu();
})

// THE OLD PAGE HAS FADED OUT AND LEFT THE DOM
// Only now its animations can be reverted (see usePageAnimation) and the
// window scrolled to the top - the next page is still invisible at this point.
// The landing page used to be reloaded instead, to get rid of its timeline.
const onPageLeft = (): void => {
  runPageCleanups();
  jumpTo(0);
}

onMounted(() => {
  appHeight();

  // ADD WINDOW EVENT LISTENER
  window.addEventListener('resize', onResize);
})

onUnmounted(() => {
  // REMOVE WINDOW EVENT LISTENER
  window.removeEventListener('resize', onResize);
})
</script>

<template>
  <!-- The fixed header comes first so the keyboard focus order matches the visual order -->
  <AppNav />
  <NavMenu />
  <main id="main-content" tabindex="-1">
    <router-view v-slot="{ Component }">
      <Transition name="fade" mode="out-in" @after-leave="onPageLeft">
        <component :is="Component" />
      </Transition>
    </router-view>
  </main>
  <DemoNotice />
  <Preloader />
  <TokenDialog />
  <AppToasts />
</template>

<style lang="scss">
.desktop {
  @media only screen and (max-width: 850px) {
    display: none !important;
  }
}

.mobile {
  // exact opposite of .desktop's query, so one of them is always visible (also at 850px)
  @media not all and (max-width: 850px) {
    display: none !important;
  }
}

.closed {
  opacity: 0;
  visibility: hidden;
  pointer-events: none !important;
}

.section,
.section-abs {
  position: relative;
  width: 100%;
  height: 100vh;

  .inner-container {
    height: 100%;
    position: relative;
  }
}

.dropdown {
  transition: all .3s;
  box-shadow: 0 0 20px rgba(0, 0, 0, .2);
  z-index: 150000;
}

.red-line {
  background-image: linear-gradient(to right, rgba(#FF0051, 0), rgba(#FF0051, 1), rgba(#FF0051, 0));
  opacity: 0.6;
  transform: rotate(45deg);
  position: absolute;
  height: 1px;
}

.btn-red {
  font-family: BasementGrotesque;
  font-size: 1.8rem;
  text-transform: uppercase;
  text-align: center;
  position: relative;
  display: flex;

  @media only screen and (max-width: 850px) {
    font-size: 16px;
  }

  &:hover {

    .btn-content {
      background-color: var(--color-white);

      .icon {
          filter: brightness(100%);
      }
    }

    span {
      color: var(--color-red);
    }

    .piece path {
      fill: var(--color-white);
    }
  }

  .btn-content {
    @include flex-center;
    padding: 1.2rem .85rem 1rem;
    background-color: var(--color-red);
    transition: all .3s;

    span {
      display: inline-block;
      margin-bottom: -.3rem;
      transition: all .3s;
    }

    .icon {
      width: 1.6rem;
      height: 1.6rem;
      filter: brightness(0%) invert(1);
      transition: all .3s;
      margin-right: .9rem;
      transform: rotate(45deg);

      @media only screen and (max-width: 850px) {
        width: 16px;
        height: 16px;
        margin-right: 10px;
      }
    }
  }

  .piece {
    display: block;
    height: 100%;
    width: 5.3rem;
    transition: all .3s;

    @media only screen and (max-width: 850px) {
        width: 45px;
    }

    path {
      transition: all .3s;
    }

    &-left {
      margin-right: -.2rem;
    }

    &-right {
      margin-left: -.2rem;
    }
  }
}


</style>
