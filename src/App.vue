<script setup>
import { ref, computed, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useContentStore } from './shared/content.js';
import { isWelcomed } from './shared/welcome.js';
import { useAccountStore } from './shared/account.js';
import { useProgressStore } from './shared/store.js';
import { fx } from './shared/fx.js';
import UpdateNotice from './shared/components/UpdateNotice.vue';
import ScrollNav from './shared/components/ScrollNav.vue';
import Skeleton from './shared/components/Skeleton.vue';

const content = useContentStore();
content.load();
const account = useAccountStore(); // khôi phục phiên đăng nhập và bắt đầu đồng bộ
const { streak } = useProgressStore();
const route = useRoute();
// trước khi route đầu tiên tải xong thì chưa có meta: đoán theo việc người dùng có phải người mới không
const bare = computed(() => route.matched.length ? !!route.meta.bare : !isWelcomed());
const tabs = [
  { to: '/hoc', label: 'Học', icon: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>' },
  { to: '/luyen-tap', label: 'Luyện tập', icon: '<rect x="3" y="6" width="18" height="12" rx="3"/><path d="M8 10v4M6 12h4M15 11h.01M18 13h.01"/>' },
  { to: '/tien-do', label: 'Tiến độ', icon: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>' },
];

// install: Chrome/Edge/Android hand us a prompt; iOS Safari has no API, so we show the steps
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const installPrompt = ref(null);
const iosHelp = ref(null);
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installPrompt.value = e; });
addEventListener('appinstalled', () => { installPrompt.value = null; });
async function install() {
  if (installPrompt.value) {
    installPrompt.value.prompt();
    await installPrompt.value.userChoice;
    installPrompt.value = null; // a prompt can only be used once
  } else iosHelp.value.showModal();
}
// the first finished item of a day grows the streak: pop the flame, after that item's own sound
const days = computed(streak), bump = ref(false);
watch(days, (n, o) => { if (n > o) { bump.value = true; setTimeout(fx.streak, 350); } });
const active = to => route.path === to || route.path.startsWith(to + '/');
</script>

<template>
  <header v-if="!bare"><div class="wrap">
    <h1>Tiếng Anh Y khoa<small>English in Medicine · sau đại học</small></h1>
    <span class="pill" :class="{ bump }" title="Chuỗi ngày học" @animationend="bump = false"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-6 1-9.5z"/></svg>{{ days }}<span class="unit-word">ngày</span></span>
    <button v-if="!standalone && (installPrompt || ios)" class="install" type="button" @click="install" aria-label="Thêm vào màn hình chính">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg><span>Cài app</span>
    </button>
    <RouterLink class="install acc" to="/tien-do/tai-khoan" :aria-label="account.email ? 'Tài khoản ' + account.email : 'Đăng nhập'">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.5-7 8-7s8 3 8 7"/></svg><span>{{ account.email ? 'Tài khoản' : 'Đăng nhập' }}</span>
    </RouterLink>
  </div></header>
  <nav v-if="!bare" class="tabs" :style="{ '--i': tabs.findIndex(t => active(t.to)) }">
    <RouterLink v-for="t in tabs" :key="t.to" :to="t.to" :aria-current="active(t.to) ? 'page' : null">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" v-html="t.icon"></svg>{{ t.label }}
    </RouterLink>
  </nav>
  <UpdateNotice />
  <dialog ref="iosHelp" class="sheet" @click.self="iosHelp.close()">
    <h2>Thêm vào màn hình chính</h2>
    <ol>
      <li>Nhấn nút <b>Chia sẻ</b> <svg class="ico" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-label="biểu tượng Chia sẻ"><path d="M12 3v12M8 7l4-4 4 4M6 11H5v10h14V11h-1"/></svg> ở thanh dưới của Safari.</li>
      <li>Kéo xuống, chọn <b>Thêm vào MH chính</b>.</li>
      <li>Nhấn <b>Thêm</b> ở góc trên bên phải.</li>
    </ol>
    <p class="mute small">Chỉ làm được trong Safari. Nếu bạn đang mở bằng Chrome hay Zalo, hãy mở link này bằng Safari trước.</p>
    <form method="dialog"><button class="btn">Đã hiểu</button></form>
  </dialog>
  <main class="wrap" :class="{ bare }" aria-live="polite">
    <RouterView v-if="bare" />
    <Skeleton v-else-if="content.status === 'loading'" cards label="Đang tải bài học…" />
    <template v-else-if="content.status === 'error'">
      <p>Không tải được bài học. Kiểm tra kết nối mạng rồi thử lại.</p>
      <div class="actions"><button class="btn" type="button" @click="content.load">Thử lại</button></div>
    </template>
    <RouterView v-else :key="route.fullPath" />
  </main>
  <ScrollNav v-if="!bare" />
</template>
