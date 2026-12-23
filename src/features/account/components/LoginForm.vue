<script setup>
import { ref } from 'vue';
import { useAccountStore } from '../../../shared/account.js';

const account = useAccountStore();
const isNew = ref(false), email = ref(''), password = ref(''), busy = ref(false), error = ref(''), notice = ref('');
const MESSAGES = {
  invalid_credentials: 'Email hoặc mật khẩu không đúng.',
  user_already_exists: 'Email này đã có tài khoản. Hãy đăng nhập.',
  email_exists: 'Email này đã có tài khoản. Hãy đăng nhập.',
  email_not_confirmed: 'Tài khoản chưa xác nhận email.',
  email_address_invalid: 'Địa chỉ email không hợp lệ.',
  user_banned: 'Tài khoản này đã bị khóa.',
  weak_password: 'Mật khẩu quá yếu. Hãy đặt mật khẩu dài hơn.',
  signup_disabled: 'Hiện chưa mở đăng ký tài khoản mới.',
  over_request_rate_limit: 'Bạn thử quá nhiều lần. Đợi vài phút rồi thử lại.',
  over_email_send_rate_limit: 'Bạn thử quá nhiều lần. Đợi vài phút rồi thử lại.',
};

async function submit() {
  busy.value = true; error.value = notice.value = '';
  const { data, error: e } = await (isNew.value ? account.signUp : account.signIn)(email.value.trim(), password.value);
  busy.value = false;
  if (e) { error.value = MESSAGES[e.code] ?? 'Không thực hiện được. Kiểm tra mạng rồi thử lại.'; return; }
  password.value = '';
  if (!data.session) notice.value = 'Hãy mở email để xác nhận tài khoản, rồi quay lại đăng nhập.';
}
function toggle() { isNew.value = !isNew.value; error.value = notice.value = ''; }
</script>

<template>
  <h2 class="page-h">{{ isNew ? 'Tạo tài khoản' : 'Đăng nhập' }}</h2>
  <p class="mute">Lưu tiến độ vào tài khoản để học tiếp trên máy khác. Tiến độ đang có trên máy này sẽ được gộp vào.</p>
  <form class="card account" @submit.prevent="submit">
    <label for="acc-email">Email</label>
    <input id="acc-email" v-model="email" class="input" type="email" autocomplete="username" required />
    <label for="acc-pw">Mật khẩu</label>
    <input id="acc-pw" v-model="password" class="input" type="password" :autocomplete="isNew ? 'new-password' : 'current-password'" :minlength="isNew ? 8 : null" required :aria-describedby="isNew ? 'acc-hint' : null" />
    <p v-if="isNew" id="acc-hint" class="mute small">Ít nhất 8 ký tự. Hãy nhớ kỹ: nếu quên, bạn phải nhờ quản trị viên đặt lại.</p>
    <p v-if="error" class="form-err" role="alert">{{ error }}</p>
    <p v-if="notice" role="status">{{ notice }}</p>
    <div class="actions">
      <button class="btn" :disabled="busy">{{ busy ? 'Đang xử lý…' : isNew ? 'Tạo tài khoản' : 'Đăng nhập' }}</button>
      <button class="btn ghost" type="button" @click="toggle">{{ isNew ? 'Tôi đã có tài khoản' : 'Tạo tài khoản mới' }}</button>
    </div>
  </form>
</template>
