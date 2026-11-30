import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('../pages/Index.vue'),
      meta: { title: 'MetaSniper | NFT sniping and minting tool' }
    },
    {
      path: '/faq',
      name: 'faq',
      component: () => import('../pages/Faq.vue'),
      meta: { title: 'FAQ | MetaSniper' }
    },
    {
      path: '/termsOfService',
      name: 'tos',
      component: () => import('../pages/Tos.vue'),
      meta: { title: 'Terms of Service | MetaSniper' }
    },
    {
      path: '/mintToken',
      name: 'mintToken',
      component: () => import('../pages/MintToken.vue'),
      meta: { title: 'Get a token | MetaSniper' }
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'error',
      component: () => import('../pages/404.vue'),
      meta: { title: 'Page not found | MetaSniper' }
    },
  ]
})

// Per-page document title and canonical URL. The site origin comes from the
// canonical link in index.html (filled from VITE_SITE_URL at build time).
const canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
const siteOrigin = canonicalLink ? new URL(canonicalLink.href).origin : window.location.origin

// Static hosting answers unknown paths with index.html (HTTP 200), so the
// "page not found" page asks search engines not to index it.
const noIndex = document.createElement('meta')
noIndex.name = 'robots'
noIndex.content = 'noindex'

router.afterEach((to) => {
  document.title = typeof to.meta.title === 'string' ? to.meta.title : 'MetaSniper'
  canonicalLink?.setAttribute('href', `${siteOrigin}${to.path}`)
  if (to.name === 'error') document.head.appendChild(noIndex)
  else noIndex.remove()
})

export default router
