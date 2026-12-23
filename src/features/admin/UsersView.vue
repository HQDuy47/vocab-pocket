<script setup>
import { computed, ref } from 'vue';
import { useAccountStore } from '../../shared/account.js';
import Skeleton from '../../shared/components/Skeleton.vue';
import { deleteUser, listUsers, setAdmin, setLocked, setPassword } from './api.js';

const users = ref(null), q = ref(''), error = ref(''), busy = ref(false), sure = ref(null), issued = ref(null);
const account = useAccountStore();
const shown = computed(() => users.value.filter(u => (u.email ?? '').toLowerCase().includes(q.value.trim().toLowerCase())));
const day = s => s ? new Date(s).toLocaleDateString('vi-VN') : '–';

async function run(work) {
  busy.value = true; error.value = '';
  try { await work(); users.value = await listUsers(); }
  catch (e) { console.error(e); error.value = 'Không thực hiện được. Kiểm tra mạng rồi thử lại.'; }
  busy.value = false; sure.value = null;
}
const load = () => run(() => {});
load();
// bấm lần đầu chỉ hỏi lại, bấm lần hai mới làm
const twice = (key, work) => sure.value === key ? run(work) : (sure.value = key);
async function resetPassword(u) {
  const password = [...crypto.getRandomValues(new Uint8Array(12))].map(b => 'abcdefghjkmnpqrstuvwxyz23456789+'[b % 32]).join('');
  issued.value = null;
  await setPassword(u.id, password);
  issued.value = { email: u.email, password };
}
</script>

<template>
  <div class="sec-h"><h2>Người dùng</h2><span v-if="users" class="mute small">{{ users.length }} tài khoản</span></div>
  <p v-if="error" class="form-err" role="alert">{{ error }}</p>
  <div v-if="issued" class="card" role="status">
    <p>Mật khẩu mới của <b>{{ issued.email }}</b>: <code>{{ issued.password }}</code></p>
    <p class="mute small">Mật khẩu này chỉ hiện một lần. Hãy gửi riêng cho người dùng và nhắc họ đổi lại ở trang Tài khoản.</p>
  </div>
  <template v-if="users">
    <input v-model="q" class="search" type="search" placeholder="Tìm theo email…" aria-label="Tìm theo email">
    <div class="card users"><table>
      <thead><tr><th>Email</th><th>Đăng ký</th><th>Đăng nhập cuối</th><th>Ngày học</th><th>Bài đã làm</th><th>Thao tác</th></tr></thead>
      <tbody><tr v-for="u in shown" :key="u.id">
        <td><b>{{ u.email }}</b> <span v-if="u.admin" class="tag">Admin</span> <span v-if="u.locked" class="tag">Đã khóa</span></td>
        <td>{{ day(u.created_at) }}</td><td>{{ day(u.last_sign_in_at) }}</td><td>{{ u.days }}</td><td>{{ u.exercises }}</td>
        <td><div v-if="u.admin" class="acts">
          <button v-if="u.email !== account.email" class="btn ghost" type="button" :disabled="busy" @click="twice('a' + u.id, () => setAdmin(u.id, false))">{{ sure === 'a' + u.id ? 'Bấm lần nữa để gỡ' : 'Gỡ quyền admin' }}</button>
        </div><div v-else class="acts">
          <button class="btn ghost" type="button" :disabled="busy" @click="run(() => setLocked(u.id, !u.locked))">{{ u.locked ? 'Mở khóa' : 'Khóa' }}</button>
          <button class="btn ghost" type="button" :disabled="busy" @click="twice('p' + u.id, () => resetPassword(u))">{{ sure === 'p' + u.id ? 'Bấm lần nữa để đặt lại' : 'Đặt lại mật khẩu' }}</button>
          <button class="btn ghost" type="button" :disabled="busy" @click="twice('a' + u.id, () => setAdmin(u.id, true))">{{ sure === 'a' + u.id ? 'Bấm lần nữa để cấp' : 'Cấp quyền admin' }}</button>
          <button class="btn ghost" type="button" :disabled="busy" @click="twice('d' + u.id, () => deleteUser(u.id))">{{ sure === 'd' + u.id ? 'Bấm lần nữa để xóa hẳn' : 'Xóa' }}</button>
        </div></td>
      </tr></tbody>
    </table><p v-if="!shown.length" class="mute">Không tìm thấy.</p></div>
    <p class="note">Xóa sẽ mất cả tài khoản lẫn tiến độ, không khôi phục được. Tài khoản bị khóa có thể vẫn dùng được đến khi phiên hiện tại hết hạn, thường trong vòng 1 giờ.</p>
  </template>
  <Skeleton v-else-if="busy" :count="5" />
  <div v-else class="actions"><button class="btn" type="button" @click="load">Thử lại</button></div>
</template>
