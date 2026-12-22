import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import { router } from './router.js';
import './styles/main.css';

try { window.speechSynthesis?.getVoices(); } catch (e) {}
// after a deploy, an open tab asks for page files that no longer exist: reload once to get the new version
router.onError((e, to) => {
  const last = Number(sessionStorage.getItem('reloaded'));
  if (!navigator.onLine || Date.now() - last < 10000) return; // offline or just reloaded: another reload can't help
  sessionStorage.setItem('reloaded', Date.now());
  location.hash = to.fullPath;
  location.reload();
});
createApp(App).use(createPinia()).use(router).mount('#app');

// fetch every page's chunk while idle, so the first tap on a tab doesn't wait on the network
const idle = window.requestIdleCallback || (f => setTimeout(f, 1500));
router.isReady().then(() => idle(() => router.getRoutes().forEach(r => {
  const c = r.components?.default;
  if (typeof c === 'function') c().catch(() => {});
})));
