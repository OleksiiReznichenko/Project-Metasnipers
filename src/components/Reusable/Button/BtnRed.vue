<script setup lang="ts">
// Red "Action" button from the design (left piece + label + right piece).
// Its markup matches the
// global `.btn-red` styles in App.vue (`.btn-content`, `.icon`, `.piece`).
import { computed } from 'vue';
import { RouterLink } from 'vue-router';
import type { RouteLocationRaw } from 'vue-router';
// App.vue rotates .icon by 45deg: the upright target becomes the design's diagonal icon
import targetIcon from '@/assets/svg/App/preloader-target.svg';

const props = withDefaults(defineProps<{
    text: string;
    to?: RouteLocationRaw;
    href?: string;
    size?: 'default' | 'small';
    disabled?: boolean;
}>(), {
    to: undefined,
    href: undefined,
    size: 'default',
    disabled: false,
});

const emit = defineEmits<{
    (e: 'click', event: MouseEvent): void;
}>();

const tag = computed(() => (props.to ? RouterLink : props.href ? 'a' : 'button'));

const tagAttrs = computed(() => {
    if (props.to) return { to: props.to };
    if (props.href) return { href: props.href, target: '_blank', rel: 'noopener noreferrer' };
    return { type: 'button', disabled: props.disabled };
});
</script>

<template>
    <component :is="tag" v-bind="tagAttrs" class="btn-red" :class="`btn-red--${size}`" @click="emit('click', $event)">
        <svg class="piece piece-left" width="46" height="38" viewBox="0 0 46 38" fill="none" aria-hidden="true"
            xmlns="http://www.w3.org/2000/svg">
            <path fill-rule="evenodd" clip-rule="evenodd"
                d="M45.1803 0H15.1311L0 11.5246H45.1803V0ZM45.1803 38V11.5246H0L30.2623 38H45.1803Z" fill="#FF0051" />
        </svg>
        <span class="btn-content">
            <img class="icon" :src="targetIcon" alt="" width="16" height="16">
            <span>{{ text }}</span>
        </span>
        <svg class="piece piece-right" width="46" height="38" viewBox="0 0 46 38" fill="none" aria-hidden="true"
            xmlns="http://www.w3.org/2000/svg">
            <path fill-rule="evenodd" clip-rule="evenodd"
                d="M0.180669 26.4753L45.3607 26.4753L15.0986 0H0.180664L0.180669 26.4753ZM0.180669 37.9999L30.2297 37.9999L45.3607 26.4754L0.180667 26.4754L0.180669 37.9999Z"
                fill="#FF0051" />
        </svg>
    </component>
</template>

<style lang="scss" scoped>
.btn-red {
    width: max-content;
    white-space: nowrap;
    cursor: pointer;

    &:disabled {
        cursor: not-allowed;
        opacity: .5;
    }

    &:focus-visible {
        outline-offset: 6px;
    }

    &--small {
        font-size: 1.45rem;

        .btn-content {
            padding: .75rem 1.2rem .6rem;
        }

        .piece {
            width: 4.1rem;
        }

        @media only screen and (max-width: 850px) {
            font-size: 16px;

            .piece {
                width: 40px;
            }
        }
    }
}
</style>
