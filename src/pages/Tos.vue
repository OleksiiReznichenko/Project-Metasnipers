<script setup lang="ts">
import AppFooter from '@/components/Singular/App/Footer.vue';

</script>

<template>
    <div class="page page-tos">
        <img src="@/assets/img/TOS/tos-bg.png" alt="" class="bg">
        <div class="inner-container">
            <h1 class="title">TERMS OF <span class="red">SERVICE</span></h1>
            <div class="text-box">
                <p class="text-box__el text-box__el--notice">
                    This is a restored portfolio version of the 2023 MetaSniper website. MetaSniper isn't an active
                    service, so these terms only cover this demo.
                </p>
                <p class="text-box__el">
                    <strong>No real transactions.</strong> The wallet, balances, token purchases and renewals are
                    simulated in your browser. No cryptocurrency is sent, and you'll never be asked for a seed phrase,
                    a private key or a payment.
                </p>
                <p class="text-box__el">
                    <strong>Example content.</strong> Prices, NFT cards and trading results come from the original
                    design or are made up. They aren't offers or financial advice.
                </p>
                <p class="text-box__el">
                    <strong>The original product.</strong> Feature descriptions refer to the MetaSniper desktop app and
                    browser extension from 2023. The app, its Discord community and its other services aren't available
                    through this website.
                </p>
                <p class="text-box__el">
                    <strong>Your data.</strong> The demo wallet and token are saved in your browser's local storage, so
                    they stay after a page refresh. Disconnect the demo wallet or clear your browser data to remove
                    them. The site has no accounts, cookies or analytics. Fonts load from Google Fonts.
                </p>
                <p class="text-box__el">
                    OpenSea, Discord, Ethereum and other names belong to their owners.
                </p>
            </div>
        </div>
        <AppFooter />
    </div>
</template>

<style lang="scss" scoped>
.page-tos {
    display: flex;
    flex-direction: column;

    .inner-container {
        @include width-restriction;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4.3rem;
        padding: 18rem 0 12rem;
    }

    .bg {
        position: fixed;
        top: 0;
        right: 0;
        width: 77rem;
        height: 77rem;
        filter: blur(5px);
    }

    .title {
        font-family: BasementGrotesque;
        display: inline-block;
        font-weight: 800;
        font-size: 7.45rem;
        line-height: 9rem;
        text-transform: uppercase;

        color: #FFFFFF;

        @media screen and (max-width: 850px) {
            font-size: 29px;
            line-height: 35px;
        }

        .red {
            color: #FF0051;
        }
    }

    .text-box {
        display: flex;
        flex-direction: column;
        gap: 2.56rem;
        width: 77rem;

        @media screen and (max-width: 850px) {
            gap: 20px;
            width: auto;
        }

        &__el {
            font-weight: 500;
            font-size: 1.71rem;
            line-height: 150%;
            color: #FFFFFF;

            @media screen and (max-width: 850px) {
                font-size: 13px;
                line-height: 16px;
            }

            strong {
                font-weight: 700;
            }

            // demo notice
            &--notice {
                padding: 1.4rem 1.8rem;
                font-size: 1.4rem;
                color: #C9CDD2;
                background-color: rgba(255, 0, 81, .08);
                border-left: .3rem solid var(--color-red);
                border-radius: .6rem;

                @media screen and (max-width: 850px) {
                    padding: 10px 12px;
                    font-size: 12px;
                    border-left-width: 3px;
                }
            }
        }
    }
}
</style>