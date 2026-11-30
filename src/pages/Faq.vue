<script setup lang="ts">
import Question from '@/components/Reusable/FAQ/Question.vue';
import AppFooter from '@/components/Singular/App/Footer.vue';
import { useSlideFunctionsStore } from '@/stores/slideFunctions';
import { ref } from 'vue';

// QUESTIONS DATA
// The questions of the original FAQ, answered for the restored website.
const questionsData = ref([{
        title: `How many <span class="red">days</span> are left on a token?`,
        text: `Each MetaSniper token stored its expiry date as a Unix timestamp, such as 1657639462, in its
            properties. Paste that number into <a class="link" href="https://www.epochconverter.com/" target="_blank"
            rel="noopener noreferrer">epochconverter.com<span class="visually-hidden"> (opens in a new tab)</span></a>
            to see the date.<br>
            Refreshing the token's metadata before buying it from another holder made sure the date was current.<br>
            In this demo, the token dialog shows the timestamp for you.`
    },
    {
        title: `How can I <span class="red">verify</span> my token?`,
        text: `Holders verified their token in the #verify-ms-token channel on the MetaSniper
            <span class="red">Discord server</span>. Verification unlocked the rest of the server.`
    },
    {
        title: `What is the <span class="red">renewal price</span>, and can I pause it?`,
        text: `A renewal cost 0.088 ETH and added 30 days to the token.<br>
            Yes. If you weren't using MetaSniper for a while, you could simply renew later. The token stayed in your
            wallet in the meantime.<br>
            You can try a demo renewal from the Start button in the menu.`
    },
    {
        title: `Does MetaSniper have its <span class="red">own node</span>?`,
        text: `Yes. Token holders got access to a MetaSniper node at no extra cost.`
    },
    {
        title: `Which <span class="red">operating systems</span> does MetaSniper support?`,
        text: `The MetaSniper desktop app ran on Windows, macOS and Linux.`
}]);

const slide = useSlideFunctionsStore();

// TOGGLE EVENT
const slideToggle = (e: Event, duration = 500) => {
    // links inside an answer just open; clicks between the cards hit no question
    if ((e.target as HTMLElement).closest('a')) return;
    const parent = (e.target as HTMLElement).closest('.question') as HTMLElement | null;
    if (!parent) return;
    if (!parent.classList.contains('animating')) {
        const target = parent.querySelector('.question__text') as HTMLElement;
        const cross = parent.querySelector('.question__header__img') as HTMLElement;
        const header = parent.querySelector('.question__header') as HTMLElement;

        cross.classList.toggle('open');
        header.setAttribute('aria-expanded', String(cross.classList.contains('open')));

        if (window.getComputedStyle(target).display === 'none') {
            slide.slideDown(target, parent, duration);
        } else {
            slide.slideUp(target, parent, duration);
        }

        parent.classList.add('animating');

        setTimeout(() => {
            parent.classList.remove('animating');
        }, duration);
    }
}

</script>

<template>
    <div class="page page-faq">
        <img src="@/assets/img/FAQ/FAQ-bg.png" alt="" class="bg">
        <div class="inner-container">
            <h1 class="title">FA
                <img class="title__img" src="@/assets/svg/LogoImg.svg" alt="Q">
            </h1>
            <div @click="e => slideToggle(e)" class="box">
                <Question v-for="(item, index) in questionsData" :key="index" :id="`faq-answer-${index}`"
                    :title="item.title" :text="item.text" />
            </div>
        </div>
        <AppFooter />
    </div>
</template>

<style lang="scss" scoped>
.page-faq {
    display: flex;
    flex-direction: column;

    .inner-container {
        @include width-restriction;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4.3rem;
        padding: 15rem 0 14.55rem;
    }

    ::v-deep(.question) {
        background-color: rgba(20, 20, 20, 0.6);
        border-radius: 15px;
        cursor: pointer;

        .red {
            color: #FF0051;
        }

        &:hover {
            & svg circle {
                stroke: #FF0051;
            }

            & svg path {
                fill: #FF0051;
            }

            & .question__header__title {
                margin-left: 2.56rem;

                @media screen and (max-width: 850px) {
                    margin-left: 0;
                }
            }
        }

        .question__wrapper {
            padding: 2.75rem 3.42rem 0;
            display: flex;
            flex-direction: column;

            @media screen and (max-width: 850px) {
                padding: 30px 20px 0;
            }
        }

        .question__header {
            display: flex;
            justify-content: space-between;
            padding-bottom: 2.75rem;

            @media screen and (max-width: 850px) {
                padding-bottom: 30px;
                display: grid;
                grid-template-columns: auto 32px;
                gap: 10px;
            }

            &__title {
                font-family: BasementGrotesque;
                font-weight: 800;
                font-size: 2.75rem;
                line-height: 3.2rem;
                letter-spacing: -0.04em;
                transition: all .3s;

                color: #FFFFFF;

                @media screen and (max-width: 850px) {
                    font-size: 17px;
                    line-height: 21px;
                }
            }

            &__img {
                height: 2.75rem;
                width: 2.75rem;
                transition: all .5s;

                @media screen and (max-width: 850px) {
                    width: 32px;
                    height: 32px;
                }

                & circle {
                    transition: all .3s;
                }

                & path {
                    transition: all .3s;
                }

                &.open {
                    rotate: 45deg;
                }
            }
        }

        .question__text {
            display: none;
            font-weight: 500;
            font-size: 1.71rem;
            line-height: 2.05rem;
            padding: 0 0 2.75rem 0;
            color: #FFFFFF;

            @media screen and (max-width: 850px) {
                padding: 0 0 30px 0;
            }

            .link {
                text-decoration: underline;

                &:hover {
                    opacity: 0.8;
                }
            }

            .red {
                color: #FF0051;
            }

            @media screen and (max-width: 850px) {
                font-size: 13px;
                line-height: 16px;
            }
        }

    }

    .red {
        color: #FF0051;
    }


    .bg {
        position: fixed;
        top: 0;
        left: 0;
        width: 50rem;
        height: 50rem;
        filter: blur(5px);
    }

    .title {
        display: inline-flex;
        font-family: BasementGrotesque;
        font-weight: 800;
        font-size: 17.1rem;
        line-height: 20.5rem;
        text-transform: uppercase;

        color: #FFFFFF;

        @media screen and (max-width: 850px) {
            font-size: 39px;
            line-height: 47px;
        }


        &__img {
            height: 17.1rem;
            margin-top: 0.5rem;


            @media screen and (max-width: 850px) {
                height: 39px;
                margin-top: 1.5px;
            }
        }
    }

    .box {
        width: 100rem;
        display: flex;
        flex-direction: column;
        gap: 1.71rem;

        @media screen and (max-width: 850px) {
            gap: 16px;
            width: auto;
        }
    }
}
</style>