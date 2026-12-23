<script setup>
import { ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useAccountStore } from '../../shared/account.js';
import Skeleton from '../../shared/components/Skeleton.vue';
import LoginForm from '../account/components/LoginForm.vue';
import { checkAdmin } from './api.js';

const account = useAccountStore(), route = useRoute();
const state = ref('checking'); // checking | ok | denied | error
async function check() {
  const email = account.email;
  if (!email) return;
  state.value = 'checking';
  let next;
  try { next = await checkAdmin(email) ? 'ok' : 'denied'; } catch (e) { console.warn('admin', e.message); next = 'error'; }
  if (account.email === email) state.value = next;
}
watch(() => account.email, check, { immediate: true });
const tabs = [
  { to: '/quan-tri/bai-hoc', label: 'Bài học', icon: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>' },
  { to: '/quan-tri/bai-test', label: 'Bài test', icon: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 13l2 2 4-4"/>' },
  { to: '/quan-tri/nguoi-dung', label: 'Người dùng', icon: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.5 3-6 6.5-6s6.5 2.5 6.5 6M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.6c2.1.8 3.5 2.8 3.5 5.4"/>' },
];
</script>

<template>
  <div class="admin" :class="{ gate: !account.email || state !== 'ok' }">
    <aside v-if="account.email && state === 'ok'">
      <div class="brand"><img src="/icon.svg" alt="" width="32" height="32"><b>Quản trị</b></div>
      <nav aria-label="Quản trị">
        <RouterLink v-for="t in tabs" :key="t.to" :to="t.to" :aria-current="route.path.startsWith(t.to) ? 'page' : null">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" v-html="t.icon"></svg>{{ t.label }}
        </RouterLink>
      </nav>
      <div class="who"><span class="small mute">{{ account.email }}</span><RouterLink class="small" to="/hoc">Về app học</RouterLink></div>
    </aside>
    <div class="body">
      <LoginForm v-if="!account.email" />
      <Skeleton v-else-if="state === 'checking'" label="Đang kiểm tra quyền…" />
      <template v-else-if="state === 'denied'">
        <p>Tài khoản {{ account.email }} không có quyền quản trị.</p>
        <div class="actions"><RouterLink class="btn" to="/hoc">Về app học</RouterLink></div>
      </template>
      <template v-else-if="state === 'error'">
        <p>Không kiểm tra được quyền quản trị. Kiểm tra mạng và chắc chắn đã chạy supabase/admin.sql.</p>
        <div class="actions"><button class="btn" type="button" @click="check">Thử lại</button></div>
      </template>
      <RouterView v-else />
    </div>
  </div>
</template>
