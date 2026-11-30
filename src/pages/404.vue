<script setup lang="ts">
import AppFooter from '@/components/Singular/App/Footer.vue';

</script>

<template>
    <div class="page page-error">
        <img class="bg" src="@/assets/svg/bg.svg" alt="">
        <img class="bg-second" src="@/assets/img/404/bg.png" alt="">
        <img class="bg-mobile" src="@/assets/svg/bg-mobile.svg" alt="">
        <div class="inner-container">
            <h1 class="title">4<img class="title__img" src="@/assets/svg/LogoImg.svg" alt="0">4</h1>
            <span class="text">PAGE <span class="text red">NOT FOUND</span></span>
            <router-link to="/" class="btn-red button">
                <svg class="piece piece-left" width="46" height="38" viewBox="0 0 46 38" fill="none"
                    xmlns="http://www.w3.org/2000/svg">
                    <path fill-rule="evenodd" clip-rule="evenodd"
                        d="M45.1803 0H15.1311L0 11.5246H45.1803V0ZM45.1803 38V11.5246H0L30.2623 38H45.1803Z"
                        fill="#FF0051" />
                </svg>
                <div class="btn-content">
                    <span>
                        <svg class="btn-content__img" viewBox="0 0 17 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path
                                d="M15.1827 3.3389L16.4063 2.11553L14.567 0.27658L13.3434 1.49995C11.9542 0.501138 10.3178 0 8.68056 0C7.04331 0 5.40693 0.501138 4.0177 1.49908L2.7941 0.275713L0.953935 2.11466L2.17753 3.33803C0.180406 6.11596 0.180406 9.88404 2.17753 12.662L0.953935 13.8853L2.79323 15.7243L4.01683 14.5009C5.40606 15.4997 7.04244 16 8.67969 16C10.3169 16 11.9533 15.4989 13.3425 14.5009L14.5661 15.7243L16.4054 13.8853L15.1818 12.662C17.179 9.88404 17.179 6.11596 15.1818 3.33803L15.1827 3.3389ZM8.68056 14.2677C7.44915 14.2677 6.27238 13.9139 5.26471 13.2559L6.90629 11.6146L5.06699 9.77566L3.42541 11.4169C2.76722 10.4094 2.41341 9.2329 2.41341 8.00173C2.41341 6.77057 2.76722 5.59402 3.42541 4.58654L5.06699 6.22781L6.90629 4.38886L5.26471 2.74759C6.27238 2.08952 7.44915 1.73578 8.68056 1.73578C9.91196 1.73578 11.0887 2.08952 12.0964 2.74759L10.4548 4.38886L12.2941 6.22781L13.9357 4.58654C14.5939 5.59402 14.9477 6.77057 14.9477 8.00173C14.9477 9.2329 14.5939 10.4094 13.9357 11.4169L12.2941 9.77566L10.4548 11.6146L12.0964 13.2559C11.0887 13.9139 9.91196 14.2677 8.68056 14.2677Z"
                                fill="white" />
                        </svg>
                        HOME
                    </span>
                </div>
                <svg class="piece piece-right" width="46" height="38" viewBox="0 0 46 38" fill="none"
                    xmlns="http://www.w3.org/2000/svg">
                    <path fill-rule="evenodd" clip-rule="evenodd"
                        d="M0.180669 26.4753L45.3607 26.4753L15.0986 0H0.180664L0.180669 26.4753ZM0.180669 37.9999L30.2297 37.9999L45.3607 26.4754L0.180667 26.4754L0.180669 37.9999Z"
                        fill="#FF0051" />
                </svg>
            </router-link>
        </div>
        <AppFooter />
    </div>
</template>

<style lang="scss" scoped>
.page-error {
    display: flex;
    flex-direction: column;

    .inner-container {
        @include width-restriction;
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 12rem 0 10.2rem;
        z-index: 10;

        @media screen and (max-width: 850px) {
            padding: 200px 0;
        }
    }

    .bg {
        position: absolute;
        width: calc(100vw - 6rem);
        left: 3rem;

        @media screen and (max-width: 850px) {
            top: 150px;
        }

        @media screen and (max-width: 550px) {
            display: none;
        }
    }

    .bg-second {
        position: absolute;
        top: 0;
        right: 0;
        width: 110rem;
        height: 90rem;
        filter: blur(5px);

        @media screen and (max-width: 850px) {
            right: -30rem;
        }
    }

    .bg-mobile {
        display: none;
        position: absolute;
        top: 0;
        right: 0;
        left: 0;
        margin-left: auto;
        margin-right: auto;

        @media screen and (max-width: 550px) {
            display: block;
        }
    }

    .title {
        display: inline-flex;
        font-family: BasementGrotesque;
        font-weight: 800;
        font-size: 44rem;
        line-height: 52rem;
        text-transform: uppercase;
        color: #FFFFFF;

        @media screen and (max-width: 1000px) {
            font-size: 40rem;
            line-height: 48rem;
        }

        @media screen and (max-width: 850px) {
            font-size: 145px;
            line-height: 174px;
        }

        @media screen and (max-width: 370px) {
            font-size: 100px;
            line-height: 125px;
        }

        &__img {
            height: 44rem;
            rotate: -12.33deg;

            @media screen and (max-width: 1000px) {
                height: 40rem;
            }

            @media screen and (max-width: 850px) {
                height: 140px;
            }

            @media screen and (max-width: 370px) {
                height: 100px;
            }
        }
    }

    .text {
        margin-top: -8rem;
        font-family: BasementGrotesque;
        font-weight: 800;
        font-size: 9.6rem;
        line-height: 11.55rem;
        text-align: center;
        text-transform: uppercase;
        white-space: nowrap;

        color: #FFFFFF;

        &.red {
            color: #FF0051;
        }

        @media screen and (max-width: 1000px) {
            font-size: 8rem;
            line-height: 10rem;
        }

        @media screen and (max-width: 850px) {
            margin-top: -30px;
            font-size: 32px;
            line-height: 39px;
        }

        @media screen and (max-width: 370px) {
            margin-top: -20px;
            font-size: 24px;
            line-height: 28px;
        }
    }

    .btn-red {
        margin-top: 6rem;

        @media screen and (max-width: 850px) {
            margin-top: 40px;
        }

        &:hover .btn-content svg path {
            fill: #FF0051;
        }

        // `&.button`: the class sits on the .btn-red element itself (a nested
        // ".button" selector never matched). Width follows the Figma button
        // (324px incl. the pieces), height stays at the design's 52px.
        &.button {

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
}
</style>