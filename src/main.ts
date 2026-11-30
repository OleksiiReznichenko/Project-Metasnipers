import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import { gsap } from 'gsap';
import ScrollTrigger from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// App.vue scrolls to the top once the outgoing page has faded out. The
// browser's own restoration would jump that page on back/forward instead.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

import './assets/css/base.css'

const app = createApp(App)

app.use(createPinia())
app.use(router)

app.mount('#app')
