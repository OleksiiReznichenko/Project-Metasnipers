<script setup lang="ts">
// Toast notifications for the simulated demo features (not part of the original design).
import { storeToRefs } from 'pinia';
import { useNotificationsStore } from '@/stores/notifications';

const notifications = useNotificationsStore();
const { items } = storeToRefs(notifications);
</script>

<template>
    <div class="toasts" aria-live="polite" aria-atomic="false">
        <TransitionGroup name="toast">
            <div v-for="item in items" :key="item.id" class="toast" :class="`toast--${item.type}`">
                <div class="toast__body">
                    <p class="toast__title">{{ item.title }}</p>
                    <p v-if="item.text" class="toast__text">{{ item.text }}</p>
                </div>
                <button type="button" class="toast__close" aria-label="Dismiss notification"
                    @click="notifications.dismiss(item.id)">
                    <svg width="12" height="12" viewBox="0 0 18 18" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
                        <path d="M1 1L17 17M17 1L1 17" stroke="currentColor" stroke-width="2.5" />
                    </svg>
                </button>
            </div>
        </TransitionGroup>
    </div>
</template>

<style lang="scss" scoped>
.toasts {
    position: fixed;
    right: 2.5rem;
    bottom: 2.5rem;
    z-index: 2500;
    display: flex;
    flex-direction: column;
    gap: 1rem;
    width: 36rem;
    pointer-events: none;

    @media only screen and (max-width: 850px) {
        right: 16px;
        bottom: 16px;
        left: 16px;
        width: auto;
        gap: 8px;
    }
}

.toast {
    display: flex;
    align-items: flex-start;
    gap: 1.2rem;
    padding: 1.4rem 1.6rem;
    background-color: rgba(20, 20, 20, .96);
    border: 1px solid #2A2A2A;
    border-left: .35rem solid var(--color-red);
    border-radius: 1rem;
    box-shadow: 0 1rem 3rem rgba(0, 0, 0, .6);
    pointer-events: auto;

    @media only screen and (max-width: 850px) {
        gap: 12px;
        padding: 14px 16px;
        border-left-width: 4px;
        border-radius: 10px;
    }

    &--success {
        border-left-color: var(--color-success);
    }

    &--info {
        border-left-color: var(--color-red);
    }

    &__body {
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: .5rem;
    }

    &__title {
        font-family: BasementGrotesque;
        font-weight: 800;
        font-size: 1.4rem;
        line-height: 1.2;
        letter-spacing: -0.02em;

        @media only screen and (max-width: 850px) {
            font-size: 15px;
        }
    }

    &__text {
        font-size: 1.2rem;
        line-height: 1.35;
        color: #C9CDD2;

        @media only screen and (max-width: 850px) {
            font-size: 13px;
        }
    }

    &__close {
        @include flex-center;
        flex-shrink: 0;
        width: 2.2rem;
        height: 2.2rem;
        color: #9A9A9A;
        transition: color .3s;

        &:hover,
        &:focus-visible {
            color: var(--color-white);
        }

        @media only screen and (max-width: 850px) {
            width: 24px;
            height: 24px;
        }
    }
}

.toast-enter-active,
.toast-leave-active {
    transition: opacity .3s, transform .3s;
}

.toast-enter-from,
.toast-leave-to {
    opacity: 0;
    transform: translateY(1.5rem);
}
</style>
