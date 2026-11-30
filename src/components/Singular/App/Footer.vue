<script setup lang="ts">
// Site footer (Figma "Footer" / "Footer / mobile" components).
import { footerLinksLeft, footerLinksRight, useNavigation } from '@/composables/useNavigation';
import SocialLinks from '@/components/Reusable/Socials/SocialLinks.vue';
import LogoImg from '@/assets/svg/Logo.svg';
import signature from '@/assets/svg/App/signature.svg';

const { runAction } = useNavigation();
</script>

<template>
    <footer class="footer">
        <div class="footer__inner">
            <section id="contacts" class="footer__contacts" tabindex="-1" aria-labelledby="footer-contacts-title">
                <h2 id="footer-contacts-title" class="visually-hidden">Contacts</h2>
                <SocialLinks variant="footer" />
            </section>

            <nav class="footer__nav" aria-label="Footer">
                <ul class="footer__links">
                    <li v-for="item in footerLinksLeft" :key="item.label">
                        <router-link v-if="item.to" :to="item.to" class="footer__link">{{ item.label }}</router-link>
                        <button v-else type="button" class="footer__link" @click="runAction(item)">{{ item.label }}</button>
                    </li>
                </ul>
                <router-link to="/" class="footer__logo" aria-label="MetaSniper home">
                    <img :src="LogoImg" alt="" width="50" height="50">
                    <span>Metasniper</span>
                </router-link>
                <ul class="footer__links footer__links--right">
                    <li v-for="item in footerLinksRight" :key="item.label">
                        <router-link v-if="item.to" :to="item.to" class="footer__link">{{ item.label }}</router-link>
                    </li>
                </ul>
            </nav>

            <div class="footer__bottom">
                <div class="footer__meta">
                    <p class="footer__copyright">© 2023 Metasniper.app</p>
                    <p class="footer__note">Portfolio demo with simulated wallet and token features.</p>
                </div>
                <img class="footer__signature" :src="signature" alt="Designed and developed by heavens.pro" width="375"
                    height="44">
            </div>
        </div>
    </footer>
</template>

<style lang="scss" scoped>
.footer {
    position: relative;
    z-index: 20;
    width: 100%;
    background-color: #000000;
    border-top: 1px solid var(--color-red);

    &__inner {
        @include width-restriction;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 5.98rem;
        padding: 8.55rem 0 6.5rem;

        @media only screen and (max-width: 850px) {
            gap: 60px;
            padding: 60px 0 40px;
        }
    }

    &__contacts {
        display: flex;
        justify-content: center;
        border-radius: 999px;

        &:focus-visible {
            outline-offset: 1rem;
        }

        @media only screen and (max-width: 850px) {
            width: 100%;
        }
    }

    &__nav {
        display: flex;
        align-items: center;
        justify-content: space-between;
        width: 100%;

        @media only screen and (max-width: 850px) {
            flex-direction: column;
            gap: 20px;
        }
    }

    &__links {
        display: flex;
        align-items: center;
        gap: 17.1rem;
        min-width: 41.9rem;

        &--right {
            justify-content: flex-end;
            min-width: 45.6rem;
        }

        @media only screen and (max-width: 850px) {
            flex-direction: column;
            gap: 20px;
            min-width: 0;
        }
    }

    &__link {
        font-family: BasementGrotesque;
        font-weight: 800;
        font-size: 2.05rem;
        line-height: 1;
        text-transform: uppercase;
        white-space: nowrap;
        color: var(--color-white);
        transition: color .3s, text-shadow .3s;

        &:hover,
        &:focus-visible {
            color: var(--color-red);
            text-shadow: 0 0 1.1rem rgba(255, 0, 81, .45), 0 0 6rem rgba(255, 0, 81, .8);
        }

        @media only screen and (max-width: 850px) {
            font-size: 24px;
        }
    }

    &__logo {
        display: flex;
        align-items: center;
        gap: 1.2rem;
        font-family: BasementGrotesque;
        font-weight: 800;
        font-size: 2.6rem;
        line-height: 1;
        text-transform: uppercase;

        img {
            width: 4.27rem;
            height: 4.27rem;
        }

        @media only screen and (max-width: 850px) {
            order: -1;
            gap: 14px;
            margin-bottom: 20px;
            font-size: 34px;

            img {
                width: 50px;
                height: 50px;
            }
        }
    }

    &__bottom {
        display: flex;
        align-items: center;
        justify-content: space-between;
        width: 100%;
        margin-top: -2.5rem;

        @media only screen and (max-width: 850px) {
            flex-direction: column;
            gap: 20px;
            margin-top: 0;
        }
    }

    &__meta {
        display: flex;
        flex-direction: column;
        gap: .4rem;

        @media only screen and (max-width: 850px) {
            align-items: center;
            text-align: center;
        }
    }

    &__copyright {
        font-weight: 400;
        font-size: 1.2rem;
        line-height: 1.88rem;

        @media only screen and (max-width: 850px) {
            font-size: 14px;
            line-height: 22px;
        }
    }

    &__note {
        font-weight: 400;
        font-size: max(12px, 1.05rem);
        color: var(--color-muted);

        @media only screen and (max-width: 850px) {
            font-size: 12px;
        }
    }

    &__signature {
        width: 32rem;
        height: auto;
        margin-right: -.85rem;

        @media only screen and (max-width: 850px) {
            width: 100%;
            max-width: 345px;
            margin-right: 0;
        }
    }
}
</style>
