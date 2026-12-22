import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import { router } from './router.js';
import './styles/main.css';

try { window.speechSynthesis?.getVoices(); } catch (e) {}
createApp(App).use(createPinia()).use(router).mount('#app');

// fetch every page's chunk while idle, so the first tap on a tab doesn't wait on the network
const idle = window.requestIdleCallback || (f => setTimeout(f, 1500));
router.isReady().then(() => idle(() => router.getRoutes().forEach(r => {
  const c = r.components?.default;
  if (typeof c === 'function') c().catch(() => {});
})));
