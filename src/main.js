import { createApp } from 'vue';
import App from './App.vue';
import { router } from './router.js';
import './styles/main.css';

try { window.speechSynthesis?.getVoices(); } catch (e) {}
createApp(App).use(router).mount('#app');
