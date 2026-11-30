<script setup lang="ts">
// FAQ accordion item. The Faq.vue page renders these items, styles them through ::v-deep(.question)
// and toggles them with event delegation (slideUp / slideDown store), so the
// class names below follow that page exactly.
// `title` and `text` contain trusted, hard-coded HTML from Faq.vue.
withDefaults(defineProps<{
    title: string;
    text: string;
    id?: string;
}>(), {
    id: undefined,
});
</script>

<template>
    <div class="question">
        <div class="question__wrapper">
            <h2 class="question__heading">
                <button type="button" class="question__header" aria-expanded="false" :aria-controls="id">
                    <span class="question__header__title" v-html="title"></span>
                    <svg class="question__header__img" viewBox="0 0 32 32" fill="none" aria-hidden="true"
                        xmlns="http://www.w3.org/2000/svg">
                        <circle cx="16" cy="16" r="14.5" stroke="#FFFFFF" stroke-width="3" />
                        <path d="M14.5 9.5H17.5V14.5H22.5V17.5H17.5V22.5H14.5V17.5H9.5V14.5H14.5V9.5Z" fill="#FFFFFF" />
                    </svg>
                </button>
            </h2>
            <div :id="id" class="question__text" v-html="text"></div>
        </div>
    </div>
</template>

<style lang="scss" scoped>
.question {
    &__heading {
        font: inherit;
    }

    &__header {
        width: 100%;
        align-items: center;
        text-align: left;
        cursor: pointer;

        &:focus-visible {
            outline-offset: 1rem;
        }
    }

    &__header__img {
        flex-shrink: 0;
    }
}
</style>
