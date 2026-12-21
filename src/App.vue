<script setup>
import { useRoute } from 'vue-router';
import { streak } from './shared/store.js';

const route = useRoute();
const tabs = [
  { to: '/hoc', label: 'Học', icon: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>' },
  { to: '/luyen-tap', label: 'Luyện tập', icon: '<rect x="3" y="6" width="18" height="12" rx="3"/><path d="M8 10v4M6 12h4M15 11h.01M18 13h.01"/>' },
  { to: '/viet', label: 'Viết', icon: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>' },
  { to: '/tien-do', label: 'Tiến độ', icon: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>' },
];
const active = to => route.path === to || route.path.startsWith(to + '/');
</script>

<template>
  <header><div class="wrap">
    <h1>Tiếng Anh Y khoa<small>English in Medicine · sau đại học</small></h1>
    <span class="pill" title="Chuỗi ngày học"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-6 1-9.5z"/></svg>{{ streak() }} ngày</span>
  </div></header>
  <nav class="tabs">
    <RouterLink v-for="t in tabs" :key="t.to" :to="t.to" :aria-current="active(t.to) ? 'page' : null">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" v-html="t.icon"></svg>{{ t.label }}
    </RouterLink>
  </nav>
  <main class="wrap" aria-live="polite">
    <RouterView :key="route.fullPath" />
  </main>
</template>
