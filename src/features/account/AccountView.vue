<script setup>
import { ref } from 'vue';
import { useAccountStore } from '../../shared/account.js';
import BackButton from '../../shared/components/BackButton.vue';
import LoginForm from './components/LoginForm.vue';

const account = useAccountStore();
const busy = ref(false), failed = ref(false);
const STATUS = { idle: '', syncing: 'Đang đồng bộ…', synced: 'Tiến độ đã được lưu vào tài khoản.', error: 'Chưa đồng bộ được. Tiến độ vẫn được giữ trên máy này.' };
async function signOut() {
  busy.value = true;
  failed.value = !!(await account.signOut()).error;
  busy.value = false;
}
</script>

<template>
  <BackButton label="Tiến độ" to="/tien-do" />
  <template v-if="account.email">
    <h2 class="page-h">Tài khoản</h2>
    <div class="card account">
      <p>Đang đăng nhập: <b>{{ account.email }}</b></p>
      <p class="mute" role="status">{{ STATUS[account.status] }}</p>
      <p v-if="failed" class="form-err" role="alert">Chưa đăng xuất được. Kiểm tra mạng rồi thử lại.</p>
      <div class="actions">
        <button v-if="account.status === 'error'" class="btn" type="button" @click="account.sync()">Đồng bộ lại</button>
        <button class="btn ghost" type="button" :disabled="busy" @click="signOut">Đăng xuất</button>
      </div>
    </div>
  </template>
  <LoginForm v-else />
</template>
