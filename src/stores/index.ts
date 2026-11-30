import { defineStore } from 'pinia'

interface State {
  mobileNavMenuOpenedIndicator: boolean;
  // true until the initial preloader has finished (entrance animations wait for it)
  preloaderVisible: boolean;
}

export const useBaseStore = defineStore({
  id: 'baseStore',

  state: (): State => ({
    mobileNavMenuOpenedIndicator: false,
    preloaderVisible: true
  }),

  actions: {
    // CHECK IF DEVICE IS TOUCH TYPE OR MOUSE TYPE
    isTouchDevice(): boolean {
      return (('ontouchstart' in window) ||  
        (navigator.maxTouchPoints > 0));
    },
    toggleMobileNavMenu(): void {
      this.$state.mobileNavMenuOpenedIndicator = !this.$state.mobileNavMenuOpenedIndicator;
    },
    closeMobileNavMenu(): void {
      this.$state.mobileNavMenuOpenedIndicator = false;
    },
    hidePreloader(): void {
      this.$state.preloaderVisible = false;
    },
  }
});
