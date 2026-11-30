<script setup lang="ts">
// Feature list shown next to each device in the pinned scene (Figma
// components "s3 / list", "s4 / list", "s6 / list"): vertical on desktop,
// horizontal strip on mobile.
import type { Topic } from '@/data/landing';
import { splitHighlight } from '@/utils/highlight';
import LogoImg from '@/assets/svg/Logo.svg';

defineProps<{
    topics: Topic[];
}>();
</script>

<template>
    <ul class="topic-list">
        <li class="topic-list__logo" aria-hidden="true"><img :src="LogoImg" alt=""></li>
        <li v-for="topic in topics" :key="topic.title" class="topic-list__item">
            <h3 class="topic-list__title">
                <span v-for="(segment, index) in splitHighlight(topic.title)" :key="index"
                    :class="{ red: segment.highlight }">{{ segment.text }}</span>
            </h3>
            <p class="topic-list__text">{{ topic.text }}</p>
        </li>
    </ul>
</template>

<style lang="scss" scoped>
.topic-list {
    display: flex;
    flex-direction: column;
    gap: 17.1rem;
    width: 28.9rem;
    padding-top: 14.87rem;

    @media only screen and (max-width: 850px) {
        --mu: min(calc(100vw / 375), calc(100vh / 812));
        flex-direction: row;
        align-items: flex-start;
        gap: calc(50 * var(--mu));
        width: max-content;
        padding-top: 0;
    }

    &__logo img {
        width: 4.53rem;
        height: 4.53rem;

        @media only screen and (max-width: 850px) {
            width: calc(30 * var(--mu));
            height: calc(30 * var(--mu));
        }
    }

    &__item {
        display: flex;
        flex-direction: column;
        gap: 1.71rem;

        @media only screen and (max-width: 850px) {
            gap: calc(20 * var(--mu));
            width: calc(263 * var(--mu));
        }
    }

    &__title {
        font-family: BasementGrotesque;
        font-weight: 800;
        font-size: 2.05rem;
        line-height: 1.2;
        letter-spacing: -0.04em;

        @media only screen and (max-width: 850px) {
            font-size: calc(18 * var(--mu));
        }
    }

    &__text {
        font-weight: 500;
        font-size: 1.71rem;
        line-height: 1.2;
        white-space: pre-line;

        @media only screen and (max-width: 850px) {
            font-size: calc(14 * var(--mu));
        }
    }
}
</style>
