<script setup>
import { ref, watch } from 'vue';
import { useAccountStore } from '../../shared/account.js';
import { checkAdmin } from '../admin/api.js';
import BackButton from '../../shared/components/BackButton.vue';
import LoginForm from './components/LoginForm.vue';

const account = useAccountStore();
const busy = ref(false), failed = ref(false);
const isAdmin = ref(false);
watch(() => account.email, async e => { isAdmin.value = !!e && await checkAdmin(e).catch(() => false); }, { immediate: true });
const password = ref(''), pwNote = ref(''), pwError = ref('');
const PW_ERRORS = { same_password: 'Mật khẩu mới phải khác mật khẩu cũ.', weak_password: 'Mật khẩu quá yếu. Hãy đặt mật khẩu dài hơn.', reauthentication_needed: 'Hãy đăng xuất, đăng nhập lại rồi đổi mật khẩu.' };
async function changePassword() {
  busy.value = true; pwNote.value = pwError.value = '';
  const { error } = await account.changePassword(password.value);
  busy.value = false;
  if (error) { pwError.value = PW_ERRORS[error.code] ?? 'Chưa đổi được mật khẩu. Kiểm tra mạng rồi thử lại.'; return; }
  password.value = ''; pwNote.value = 'Đã đổi mật khẩu.';
}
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
        <RouterLink v-if="isAdmin" class="btn ghost" to="/quan-tri">Trang quản trị</RouterLink>
        <button class="btn ghost" type="button" :disabled="busy" @click="signOut">Đăng xuất</button>
      </div>
    </div>
    <form class="card account" @submit.prevent="changePassword">
      <input type="text" autocomplete="username" :value="account.email" hidden>
      <label for="new-pw">Mật khẩu mới</label>
      <input id="new-pw" v-model="password" class="input" type="password" autocomplete="new-password" minlength="8" required aria-describedby="new-pw-hint">
      <p id="new-pw-hint" class="mute small">Ít nhất 8 ký tự.</p>
      <p v-if="pwError" class="form-err" role="alert">{{ pwError }}</p>
      <p v-if="pwNote" role="status">{{ pwNote }}</p>
      <div class="actions"><button class="btn ghost" :disabled="busy">Đổi mật khẩu</button></div>
    </form>
  </template>
  <LoginForm v-else />
</template>
