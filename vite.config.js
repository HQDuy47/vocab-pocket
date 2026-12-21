import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

// base './' so the build also works from a sub-path (e.g. GitHub Pages).
export default defineConfig({ base: './', plugins: [vue()] });
