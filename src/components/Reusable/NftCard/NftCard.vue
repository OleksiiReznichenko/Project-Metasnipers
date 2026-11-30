<script setup lang="ts">
// Collectible card from the Figma "nft card" component.
// The whole card scales from one
// CSS custom property (--card-width) because the design uses the same card at
// many sizes (126px, 277px, 453px …).
import { computed, ref } from 'vue';
import type { NftCardData } from '@/data/landing';
import verifiedIcon from '@/assets/svg/NftCard/verified.svg';
import ethIcon from '@/assets/svg/NftCard/eth.svg';
import snowflakeIcon from '@/assets/svg/NftCard/snowflake.svg';

const props = withDefaults(defineProps<{
    card: NftCardData;
    blurred?: boolean;
    interactive?: boolean;
}>(), {
    blurred: false,
    interactive: false,
});

const liked = ref(false);
const likes = computed(() => props.card.likes + (liked.value ? 1 : 0));
</script>

<template>
    <article class="nft-card" :class="{ 'nft-card--blurred': blurred }" :aria-hidden="blurred ? 'true' : undefined">
        <img class="nft-card__image" :src="card.image" :alt="blurred ? '' : `${card.name} #${card.number} artwork`"
            loading="lazy" draggable="false">
        <div class="nft-card__info">
            <div class="nft-card__row">
                <div class="nft-card__col">
                    <span class="nft-card__name">
                        <span class="nft-card__name-text">{{ card.name }}</span>
                        <img class="nft-card__verified" :src="verifiedIcon" alt="Verified">
                    </span>
                    <span class="nft-card__number">{{ card.number }}</span>
                </div>
                <div class="nft-card__col nft-card__col--right">
                    <span class="nft-card__label">Price</span>
                    <span class="nft-card__price">
                        <img class="nft-card__eth" :src="ethIcon" alt="">{{ card.price }}<span class="visually-hidden"> ETH</span>
                    </span>
                    <span class="nft-card__last">
                        <span class="nft-card__label nft-card__label--small">Last</span>
                        <img class="nft-card__eth nft-card__eth--small" :src="ethIcon" alt="">{{ card.last }}<span class="visually-hidden"> ETH</span>
                    </span>
                </div>
            </div>
            <div class="nft-card__divider"></div>
            <div class="nft-card__footer">
                <img class="nft-card__icon" :src="snowflakeIcon" alt="">
                <component :is="interactive ? 'button' : 'span'" class="nft-card__likes"
                    v-bind="interactive ? { type: 'button', 'aria-pressed': liked, 'aria-label': `Like ${card.name} (${likes} likes)` } : {}"
                    :class="{ 'nft-card__likes--active': liked }" @click="interactive && (liked = !liked)">
                    <svg class="nft-card__icon" viewBox="0 0 25 22" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
                        <path v-if="liked" fill="currentColor"
                            d="M10.508 21.0097L8.92858 19.547C6.52749 17.343 4.43912 15.2081 2.66346 13.1423C0.88782 11.0766 0 8.89096 0 6.58544C0 4.7126 0.623736 3.14681 1.87121 1.88807C3.1187 0.629358 4.66939 0 6.52329 0C7.50437 0 8.4757 0.221795 9.43731 0.665384C10.3989 1.10897 11.2756 1.85344 12.0672 2.89878C12.9561 1.85344 13.8521 1.10897 14.7554 0.665384C15.6587 0.221795 16.6105 0 17.6111 0C19.4785 0 21.0408 0.629358 22.298 1.88807C23.5552 3.14681 24.1838 4.7126 24.1838 6.58544C24.1838 8.89096 23.2878 11.0766 21.4956 13.1423C19.7035 15.2081 17.6123 17.3485 15.2223 19.5635L13.6593 21.0097C13.2078 21.4199 12.6799 21.625 12.0755 21.625C11.4712 21.625 10.9487 21.4199 10.508 21.0097Z" />
                        <path v-else fill="currentColor"
                            d="M10.508 21.0097L8.92858 19.547C6.52749 17.343 4.43912 15.2081 2.66346 13.1423C0.88782 11.0766 0 8.89096 0 6.58544C0 4.7126 0.623736 3.14681 1.87121 1.88807C3.1187 0.629358 4.66939 0 6.52329 0C7.50437 0 8.4757 0.221795 9.43731 0.665384C10.3989 1.10897 11.2756 1.85344 12.0672 2.89878C12.9561 1.85344 13.8521 1.10897 14.7554 0.665384C15.6587 0.221795 16.6105 0 17.6111 0C19.4785 0 21.0408 0.629358 22.298 1.88807C23.5552 3.14681 24.1838 4.7126 24.1838 6.58544C24.1838 8.89096 23.2878 11.0766 21.4956 13.1423C19.7035 15.2081 17.6123 17.3485 15.2223 19.5635L13.6593 21.0097C13.2078 21.4199 12.6799 21.625 12.0755 21.625C11.4712 21.625 10.9487 21.4199 10.508 21.0097ZM11.2261 5.48428C10.7449 4.5751 10.0708 3.819 9.20388 3.21598C8.33699 2.61296 7.44493 2.31145 6.5277 2.31145C5.28972 2.31145 4.27751 2.71028 3.49108 3.50794C2.70466 4.3056 2.31145 5.33143 2.31145 6.58544C2.31145 7.69665 2.68366 8.86028 3.42808 10.0763C4.17248 11.2924 5.05999 12.475 6.09061 13.6241C7.12122 14.7733 8.19398 15.8445 9.30886 16.8378C10.4237 17.831 11.3442 18.6618 12.0703 19.33C12.8006 18.6687 13.7217 17.837 14.8336 16.835C15.9454 15.8329 17.0199 14.7552 18.0571 13.6018C19.0943 12.4485 19.9895 11.2665 20.7427 10.0558C21.4958 8.84515 21.8724 7.68719 21.8724 6.58191C21.8724 5.33341 21.4708 4.30954 20.6676 3.5103C19.8644 2.71107 18.8482 2.31145 17.6191 2.31145C16.6741 2.31145 15.773 2.6081 14.9159 3.20139C14.0587 3.79469 13.3755 4.55565 12.8664 5.48428C12.7659 5.66188 12.6444 5.79022 12.5018 5.86932C12.3592 5.94839 12.2019 5.98793 12.0297 5.98793C11.8576 5.98793 11.7022 5.94839 11.5636 5.86932C11.4249 5.79022 11.3124 5.66188 11.2261 5.48428Z" />
                    </svg>
                    <span>{{ likes }}</span>
                </component>
            </div>
        </div>
    </article>
</template>

<style lang="scss" scoped>
.nft-card {
    // One design pixel of the 178px wide Figma component
    --u: calc(var(--card-width, 178px) / 178);

    display: flex;
    flex-direction: column;
    gap: calc(var(--u) * 12);
    width: calc(var(--u) * 178);
    padding: calc(var(--u) * 1) calc(var(--u) * 1) calc(var(--u) * 13);
    font-family: 'Poppins', var(--font-text);
    color: #E5E8EB;
    background-color: rgba(48, 51, 57, .5);
    border: max(1px, calc(var(--u) * 1)) solid #151B22;
    border-radius: calc(var(--u) * 12);

    &--blurred {
        filter: blur(calc(var(--u) * 5));
    }

    &__image {
        width: 100%;
        aspect-ratio: 176 / 177;
        object-fit: cover;
        border-radius: calc(var(--u) * 12);
        background-color: #A2E5F4;
    }

    &__info {
        display: flex;
        flex-direction: column;
    }

    &__row {
        display: flex;
        justify-content: space-between;
        padding: 0 calc(var(--u) * 11);
    }

    &__col {
        display: flex;
        flex-direction: column;
        min-width: 0;

        &--right {
            align-items: flex-end;
        }
    }

    &__name {
        display: flex;
        align-items: center;
        gap: calc(var(--u) * 8);
        font-size: calc(var(--u) * 12);
        line-height: 1.5;
        font-weight: 500;
        color: #8A939B;
    }

    &__name-text {
        max-width: calc(var(--u) * 46);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    &__verified {
        width: calc(var(--u) * 11);
        height: calc(var(--u) * 11);
    }

    &__number {
        font-size: calc(var(--u) * 12);
        line-height: 1.5;
        font-weight: 700;
    }

    &__label {
        font-size: calc(var(--u) * 12);
        line-height: 1.5;
        font-weight: 400;
        color: #8A939B;

        &--small {
            font-size: calc(var(--u) * 11);
        }
    }

    &__price {
        display: flex;
        align-items: center;
        gap: calc(var(--u) * 7);
        font-size: calc(var(--u) * 14);
        line-height: 1.5;
        font-weight: 700;
    }

    &__last {
        display: flex;
        align-items: center;
        gap: calc(var(--u) * 6);
        font-size: calc(var(--u) * 11);
        line-height: 1.5;
        font-weight: 600;
    }

    &__eth {
        width: calc(var(--u) * 8);
        height: calc(var(--u) * 14);

        &--small {
            width: calc(var(--u) * 6);
            height: calc(var(--u) * 11);
        }
    }

    &__divider {
        height: calc(var(--u) * 8);
        margin-top: calc(var(--u) * 16);
        background: linear-gradient(180deg, rgba(37, 42, 49, .6), rgba(37, 42, 49, 0));
    }

    &__footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: calc(var(--u) * 4) calc(var(--u) * 11) 0;
        color: #8A939B;
    }

    &__icon {
        width: calc(var(--u) * 18);
        height: calc(var(--u) * 18);
    }

    &__likes {
        display: flex;
        align-items: center;
        gap: calc(var(--u) * 6);
        font-size: calc(var(--u) * 12);
        line-height: 1.5;
        font-weight: 400;
        color: #8A939B;
        transition: color .3s;

        svg {
            transition: transform .3s;
        }

        &--active {
            color: var(--color-red);
        }
    }

    button.nft-card__likes {
        &:hover,
        &:focus-visible {
            color: var(--color-red);

            svg {
                transform: scale(1.15);
            }
        }

        &:focus-visible {
            outline-offset: calc(var(--u) * 3);
        }
    }
}
</style>
