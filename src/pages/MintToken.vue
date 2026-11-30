<script setup lang="ts">
import AppFooter from '@/components/Singular/App/Footer.vue';
import { gsap } from 'gsap';
import { useDemoTokenStore } from '@/stores/demoToken';
import { usePageAnimation } from '@/composables/usePageAnimation';
import { isMobileLayout, prefersReducedMotion } from '@/utils/media';
import { formatDays } from '@/utils/format';

// The buttons open the simulated purchase / renewal dialog (originally OpenSea links)
const tokenStore = useDemoTokenStore();

const initAnimation = () => {
    let windowHeight = window.innerHeight;
    let windowWidth = window.innerWidth;

    ///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
    // CSS UNITS IN PIXELS
    const rem = 1 * parseFloat(getComputedStyle(document.documentElement).fontSize);
    const vh = windowHeight / 100;

    ///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
    // HTML ELEMENTS SIZE
    const imgHeight = (document.querySelector('.first-section .logo') as HTMLElement).offsetHeight;
    const container = document.querySelector('.height-container') as HTMLElement;
    const containerHeight = container.offsetHeight + 15 * rem;
    const unoccupiedHeight = windowHeight - containerHeight > 0 ? windowHeight - containerHeight : 0;

    ///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
    // GSAP TIMELINE
    const timeline = gsap.timeline({
        scrollTrigger: {
            trigger: '.page',
            start: 'top 0%',
            end: `+=${60 * vh}`,
            scrub: 1
        }
    });

    if (!isMobileLayout()) timeline.to('.first-section .logo', { duration: 5, delay: 0, y: imgHeight / 4 + unoccupiedHeight, scale: 0.5, ease: 'linear' })
    else timeline.to('.first-section .logo', { duration: 5, delay: 0, y: 100 + imgHeight / 2, scale: 0.5, ease: 'linear' })
}

// Rebuilt after viewport changes; reverted only once the page has faded out.
// The token image stays still when the visitor prefers reduced motion.
usePageAnimation(() => {
    if (!prefersReducedMotion()) initAnimation();
});
</script>

<template>
    <div class="page page-mini-token">
        <img src="@/assets/img/MintToken/bg.png" alt="" class="bg second desktop">
        <img src="@/assets/svg/bg.svg" alt="" class="bg first desktop">
        <img src="@/assets/svg/bg-mobile.svg" class="bg third mobile" alt="">
        <div class="inner-container">
            <div class="first-section">
                <div class="height-container">
                    <h1 class="heading">
                        <span class="title">buy our <span class="title red">token</span></span>
                        <span class="to-start">to start</span>
                    </h1>
                    <button type="button" class="btn-red button" aria-haspopup="dialog"
                        @click="tokenStore.openDialog('purchase')">
                        <svg class="piece piece-left" width="46" height="38" viewBox="0 0 46 38" fill="none"
                            aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
                            <path fill-rule="evenodd" clip-rule="evenodd"
                                d="M45.1803 0H15.1311L0 11.5246H45.1803V0ZM45.1803 38V11.5246H0L30.2623 38H45.1803Z"
                                fill="#FF0051" />
                        </svg>
                        <span class="btn-content">
                            <span>
                                <svg class="btn-content__img" viewBox="0 0 17 16" fill="none" aria-hidden="true"
                                    xmlns="http://www.w3.org/2000/svg">
                                    <path
                                        d="M15.1827 3.3389L16.4063 2.11553L14.567 0.27658L13.3434 1.49995C11.9542 0.501138 10.3178 0 8.68056 0C7.04331 0 5.40693 0.501138 4.0177 1.49908L2.7941 0.275713L0.953935 2.11466L2.17753 3.33803C0.180406 6.11596 0.180406 9.88404 2.17753 12.662L0.953935 13.8853L2.79323 15.7243L4.01683 14.5009C5.40606 15.4997 7.04244 16 8.67969 16C10.3169 16 11.9533 15.4989 13.3425 14.5009L14.5661 15.7243L16.4054 13.8853L15.1818 12.662C17.179 9.88404 17.179 6.11596 15.1818 3.33803L15.1827 3.3389ZM8.68056 14.2677C7.44915 14.2677 6.27238 13.9139 5.26471 13.2559L6.90629 11.6146L5.06699 9.77566L3.42541 11.4169C2.76722 10.4094 2.41341 9.2329 2.41341 8.00173C2.41341 6.77057 2.76722 5.59402 3.42541 4.58654L5.06699 6.22781L6.90629 4.38886L5.26471 2.74759C6.27238 2.08952 7.44915 1.73578 8.68056 1.73578C9.91196 1.73578 11.0887 2.08952 12.0964 2.74759L10.4548 4.38886L12.2941 6.22781L13.9357 4.58654C14.5939 5.59402 14.9477 6.77057 14.9477 8.00173C14.9477 9.2329 14.5939 10.4094 13.9357 11.4169L12.2941 9.77566L10.4548 11.6146L12.0964 13.2559C11.0887 13.9139 9.91196 14.2677 8.68056 14.2677Z"
                                        fill="white" />
                                </svg>
                                GET A TOKEN
                            </span>
                        </span>
                        <svg class="piece piece-right" width="46" height="38" viewBox="0 0 46 38" fill="none"
                            aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
                            <path fill-rule="evenodd" clip-rule="evenodd"
                                d="M0.180669 26.4753L45.3607 26.4753L15.0986 0H0.180664L0.180669 26.4753ZM0.180669 37.9999L30.2297 37.9999L45.3607 26.4754L0.180667 26.4754L0.180669 37.9999Z"
                                fill="#FF0051" />
                        </svg>
                    </button>
                    <p class="token-status" :class="{ 'token-status--active': tokenStore.isActive }" aria-live="polite">
                        <template v-if="tokenStore.token">
                            Demo token #{{ tokenStore.token.id }} ·
                            {{ tokenStore.isActive ? `${formatDays(tokenStore.daysLeft)} left` : 'expired' }}
                        </template>
                        <template v-else>Demo purchase. No real payment required.</template>
                    </p>
                    <img src="@/assets/img/MintToken/headerImage.png" alt="Red MetaSniper “S” token" class="logo"
                        width="800" height="800">
                </div>
            </div>
            <div class="second-section">
                <div class="box">
                    <div class="item">
                        <div class="item__wrapper">
                            <img src="@/assets/svg/MintToken/card1.svg" alt="" class="item__logo">
                            <h2 class="item__title">ETH <span class="item__title red">contract minter</span></h2>
                            <p class="item__text">Several minting modes to get your transaction confirmed in the first
                                blocks with optimal gas.</p>
                        </div>
                    </div>
                    <div class="item">
                        <div class="item__wrapper">
                            <img src="@/assets/svg/MintToken/card2.svg" alt="" class="item__logo">
                            <h2 class="item__title">OpenSea <span class="item__title red">Autosniper</span></h2>
                            <p class="item__text">Fully automated OpenSea sniping: set a price and let the bot do the rest.
                                Filter snipes by traits and rarity rank.</p>
                        </div>
                    </div>
                    <div class="item">
                        <div class="item__wrapper">
                            <img src="@/assets/svg/MintToken/card3.svg" alt="" class="item__logo">
                            <h2 class="item__title">Mass create <span class="item__title red">wallets</span></h2>
                            <p class="item__text">Create wallets and disperse funds in a few clicks.<br /><br />ETH / SOL /
                                KLAY</p>
                        </div>
                    </div>
                    <div class="item">
                        <div class="item__wrapper">
                            <img src="@/assets/svg/MintToken/card4.svg" alt="" class="item__logo">
                            <h2 class="item__title">Automated <span class="item__title red">mass</span><br />OpenSea <span
                                    class="item__title red">offers</span></h2>
                            <p class="item__text">Fully automated OpenSea bidding, without confirming each bid by hand.</p>
                        </div>
                    </div>
                    <div class="item">
                        <div class="item__wrapper">
                            <img src="@/assets/svg/MintToken/card5.svg" alt="" class="item__logo">
                            <h2 class="item__title">Disperse / collect <span class="item__title red">tokens</span></h2>
                            <p class="item__text">Send funds to burner wallets, then collect the tokens and NFTs back.</p>
                        </div>
                    </div>
                    <div class="item">
                        <div class="item__wrapper">
                            <img src="@/assets/svg/MintToken/card6.svg" alt="" class="item__logo">
                            <h2 class="item__title"><span class="item__title red">Whitelist</span> toolbox</h2>
                            <p class="item__text">Automates whitelist tasks in Discord communities.</p>
                        </div>
                    </div>
                    <div class="item">
                        <div class="item__wrapper">
                            <img src="@/assets/svg/MintToken/card7.svg" alt="" class="item__logo">
                            <h2 class="item__title">Browser <span class="item__title red">extension</span></h2>
                            <p class="item__text">Rarity ranks, quick buy and more, right inside OpenSea.</p>
                        </div>
                    </div>
                    <div class="item">
                        <div class="item__wrapper">
                            <img src="@/assets/svg/MintToken/card8.svg" alt="" class="item__logo">
                            <h2 class="item__title"><span class="item__title red">KLAY</span> contract minting</h2>
                            <p class="item__text">Mint straight from Klaytn smart contracts with the same task modes as the ETH minter.</p>
                        </div>
                    </div>
                    <div class="item">
                        <div class="item__wrapper">
                            <img src="@/assets/svg/MintToken/card9.svg" alt="" class="item__logo">
                            <h2 class="item__title"><span class="item__title red">Discord</span> integration</h2>
                            <p class="item__text">Quick tasks in your own Discord server for easy minting on your
                                phone.</p>
                        </div>
                    </div>
                </div>
                <div class="bottom">
                    <span class="bottom__text">Can’t get enough?</span>
                    <button type="button" class="btn-red button second" aria-haspopup="dialog"
                        @click="tokenStore.openDialog('renewal')">
                        <svg class="piece piece-left" width="46" height="38" viewBox="0 0 46 38" fill="none"
                            aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
                            <path fill-rule="evenodd" clip-rule="evenodd"
                                d="M45.1803 0H15.1311L0 11.5246H45.1803V0ZM45.1803 38V11.5246H0L30.2623 38H45.1803Z"
                                fill="#FF0051" />
                        </svg>
                        <span class="btn-content">
                            <span>
                                <svg class="btn-content__img" viewBox="0 0 17 16" fill="none" aria-hidden="true"
                                    xmlns="http://www.w3.org/2000/svg">
                                    <path
                                        d="M15.1827 3.3389L16.4063 2.11553L14.567 0.27658L13.3434 1.49995C11.9542 0.501138 10.3178 0 8.68056 0C7.04331 0 5.40693 0.501138 4.0177 1.49908L2.7941 0.275713L0.953935 2.11466L2.17753 3.33803C0.180406 6.11596 0.180406 9.88404 2.17753 12.662L0.953935 13.8853L2.79323 15.7243L4.01683 14.5009C5.40606 15.4997 7.04244 16 8.67969 16C10.3169 16 11.9533 15.4989 13.3425 14.5009L14.5661 15.7243L16.4054 13.8853L15.1818 12.662C17.179 9.88404 17.179 6.11596 15.1818 3.33803L15.1827 3.3389ZM8.68056 14.2677C7.44915 14.2677 6.27238 13.9139 5.26471 13.2559L6.90629 11.6146L5.06699 9.77566L3.42541 11.4169C2.76722 10.4094 2.41341 9.2329 2.41341 8.00173C2.41341 6.77057 2.76722 5.59402 3.42541 4.58654L5.06699 6.22781L6.90629 4.38886L5.26471 2.74759C6.27238 2.08952 7.44915 1.73578 8.68056 1.73578C9.91196 1.73578 11.0887 2.08952 12.0964 2.74759L10.4548 4.38886L12.2941 6.22781L13.9357 4.58654C14.5939 5.59402 14.9477 6.77057 14.9477 8.00173C14.9477 9.2329 14.5939 10.4094 13.9357 11.4169L12.2941 9.77566L10.4548 11.6146L12.0964 13.2559C11.0887 13.9139 9.91196 14.2677 8.68056 14.2677Z"
                                        fill="white" />
                                </svg>
                                RENEW TOKEN
                            </span>
                        </span>
                        <svg class="piece piece-right" width="46" height="38" viewBox="0 0 46 38" fill="none"
                            aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
                            <path fill-rule="evenodd" clip-rule="evenodd"
                                d="M0.180669 26.4753L45.3607 26.4753L15.0986 0H0.180664L0.180669 26.4753ZM0.180669 37.9999L30.2297 37.9999L45.3607 26.4754L0.180667 26.4754L0.180669 37.9999Z"
                                fill="#FF0051" />
                        </svg>
                    </button>
                </div>
            </div>
        </div>
        <AppFooter />
    </div>
</template>

<style lang="scss" scoped>
.page-mini-token {
    display: flex;
    flex-direction: column;
    position: relative;

    .bg {
        position: absolute;

        &.first {
            top: 0;
            left: 0;
            width: 100vw;

            @media screen and (max-width: 850px) {
                width: auto;
                height: auto;
            }
        }

        &.second {
            position: fixed;
            right: 0;
            height: 100vh;
            filter: blur(5px);
        }

        &.third {
            display: none;
            left: 0;
            right: 0;
            margin-left: auto;
            margin-right: auto;

            @media screen and (max-width: 500px) {
                display: block;
            }
        }
    }

    .inner-container {
        @include width-restriction;
        display: flex;
        flex-direction: column;
        align-items: center;
        z-index: 10;
        padding-bottom: 8.5rem;
    }

    .red {
        color: #FF0051;
    }

    .btn-red {
        margin-top: 2rem;
        position: relative;
        z-index: 100;

        &.second {
            @media screen and (max-width: 850px) {
                margin: 0;
            }
        }

        @media screen and (max-width: 850px) {
            margin: 30px 0;
        }

        &:hover .btn-content svg path {
            fill: #FF0051;
        }

        // `&.button`: the class sits on the .btn-red element itself (a nested
        // ".button" selector never matched). Width follows the Figma button
        // (324px incl. the pieces), height stays at the design's 52px.
        &.button {
            position: relative;
            z-index: 100;

            .btn-content {
                min-width: 17rem;
                white-space: nowrap;
                display: flex;
                gap: 1rem;

                @media screen and (max-width: 850px) {
                    min-width: 0;
                }

                span {
                    display: inline-flex;
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                }
            }
        }
    }

    .btn-content__img {
        height: 1.6rem;

        @media screen and (max-width: 850px) {
            height: 14px;
        }

        & path {
            transition: all .3s;
        }
    }

    .first-section {
        padding-top: 15rem;
        width: 100%;
        height: auto;
        display: flex;
        flex-direction: column;
        align-items: center;
        min-height: var(--app-height);

        .height-container {
            display: flex;
            flex-direction: column;
            align-items: center;
        }

        .title {
            font-family: BasementGrotesque;
            font-weight: 800;
            font-size: 6.15rem;
            line-height: 7.36rem;
            text-transform: uppercase;
            position: relative;
            z-index: 100;

            @media screen and (max-width: 850px) {
                font-size: 31px;
                line-height: 37px;
            }

            @media screen and (max-width: 340px) {
                font-size: 28px;
                line-height: 35px;
            }
        }

        .to-start {
            font-family: BasementGrotesque;
            font-weight: 800;
            font-size: 10.7rem;
            line-height: 13rem;
            text-transform: uppercase;
            position: relative;
            z-index: 100;

            @media screen and (max-width: 850px) {
                font-size: 53px;
                line-height: 65px;
            }

            @media screen and (max-width: 340px) {
                font-size: 49px;
                line-height: 61px;
            }
        }

        // h1 wrapper around the two title lines (keeps the stacked layout)
        .heading {
            display: flex;
            flex-direction: column;
            align-items: center;
            font: inherit;
        }

        // state of the simulated demo token
        .token-status {
            position: relative;
            z-index: 100;
            display: flex;
            align-items: center;
            gap: .8rem;
            margin-top: 1.6rem;
            font-size: max(12px, 1.3rem);
            color: var(--color-muted);

            &::before {
                content: '';
                width: .7rem;
                height: .7rem;
                border-radius: 50%;
                background-color: #444;
            }

            &--active {
                color: var(--color-white);

                &::before {
                    background-color: var(--color-success);
                    box-shadow: 0 0 .8rem var(--color-success);
                }
            }

            @media screen and (max-width: 850px) {
                gap: 8px;
                margin: -14px 0 24px;
                font-size: 12px;
                text-align: center;

                &::before {
                    width: 7px;
                    height: 7px;
                    flex-shrink: 0;
                }
            }
        }

        .logo {
            margin-top: -10rem;
            width: 65.15rem;
            height: 65.15rem;
            border-radius: 1.71rem; // Figma: rounded rectangle r=20

            @media screen and (max-width: 850px) {
                width: 100%;
                height: auto;
                margin-bottom: 50px;
                margin-top: auto;
            }
        }
    }

    .second-section {
        margin-top: 10rem;
        width: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        position: relative;
        z-index: 100;

        @media screen and (max-width: 850px) {
            margin-top: 0;
        }

        .box {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            width: 100%;
            gap: 1.71rem;

            @media screen and (max-width: 850px) {
                grid-template-columns: 1fr;
                gap: 16px;
            }

            .item {
                display: flex;
                background: rgba(20, 20, 20, 0.6);
                border-radius: 15px;

                &__wrapper {
                    padding: 2.56rem 2.56rem 5.5rem 4rem;
                    display: flex;
                    flex-direction: column;
                    gap: 2.56rem;
                }

                &__logo {
                    height: 3.42rem;
                    width: 3.42rem;

                    @media screen and (max-width: 850px) {
                        width: 30px;
                        height: 30px;
                    }
                }

                &__title {
                    font-family: BasementGrotesque;
                    font-weight: 800;
                    font-size: 2.75rem;
                    line-height: 3.25rem;
                    letter-spacing: -0.04em;

                    @media screen and (max-width: 850px) {
                        font-size: 19px;
                        line-height: 23px;
                    }
                }

                &__text {
                    font-weight: 500;
                    font-size: 1.71rem;
                    line-height: 2.05rem;
                    color: #FFFFFF;

                    @media screen and (max-width: 850px) {
                        font-size: 13px;
                        line-height: 16px;
                    }
                }
            }
        }

        .bottom {
            margin-top: 6.85rem;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 1.5rem;

            @media screen and (max-width: 850px) {
                gap: 16px;
            }

            &__text {
                font-family: BasementGrotesque;
                font-weight: 800;
                font-size: 3.42rem;
                line-height: 4.1rem;
                letter-spacing: -0.04em;

                @media screen and (max-width: 850px) {
                    font-size: 23px;
                    line-height: 28px;
                }
            }
        }
    }
}</style>