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
const tabs = [['/quan-tri/bai-hoc', 'Bài học'], ['/quan-tri/nguoi-dung', 'Người dùng']];
</script>

<template>
  <div class="admin">
    <div class="sec-h"><h1>Quản trị</h1><RouterLink to="/hoc">Về app học</RouterLink></div>
    <LoginForm v-if="!account.email" />
    <Skeleton v-else-if="state === 'checking'" label="Đang kiểm tra quyền…" />
    <p v-else-if="state === 'denied'">Tài khoản {{ account.email }} không có quyền quản trị.</p>
    <template v-else-if="state === 'error'">
      <p>Không kiểm tra được quyền quản trị. Kiểm tra mạng và chắc chắn đã chạy supabase/admin.sql.</p>
      <div class="actions"><button class="btn" type="button" @click="check">Thử lại</button></div>
    </template>
    <template v-else>
      <nav class="seg" aria-label="Quản trị">
        <RouterLink v-for="[to, label] in tabs" :key="to" :to="to" custom v-slot="{ navigate }">
          <button type="button" :aria-pressed="route.path.startsWith(to)" @click="navigate">{{ label }}</button>
        </RouterLink>
      </nav>
      <RouterView />
    </template>
  </div>
</template>
