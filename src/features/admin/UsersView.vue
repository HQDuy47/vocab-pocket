<script setup>
import { computed, ref } from 'vue';
import { useAccountStore } from '../../shared/account.js';
import Skeleton from '../../shared/components/Skeleton.vue';
import { deleteUser, listUsers, setAdmin, setLocked, setPassword } from './api.js';

const users = ref(null), q = ref(''), error = ref(''), busy = ref(false), sure = ref(null), issued = ref(null);
const account = useAccountStore();
const shown = computed(() => users.value.filter(u => (u.email ?? '').toLowerCase().includes(q.value.trim().toLowerCase())));
const dlg = ref(null), curId = ref(null), copied = ref(false);
const cur = computed(() => users.value?.find(u => u.id === curId.value));
function manage(u) { curId.value = u.id; sure.value = issued.value = null; error.value = ''; dlg.value.showModal(); }
// sự kiện close đến muộn: có thể hộp đã được mở lại cho người khác
function closed() { if (!dlg.value.open) curId.value = issued.value = null; }
const recent = computed(() => users.value.filter(u => u.last_sign_in_at && Date.now() - new Date(u.last_sign_in_at) < 7 * 864e5).length);
async function copy() { try { await navigator.clipboard.writeText(issued.value.password); copied.value = true; } catch (e) { copied.value = false; } }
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
  issued.value = null; copied.value = false;
  await setPassword(u.id, password);
  issued.value = { password };
}
</script>

<template>
  <div class="abar"><h1>Người dùng</h1></div>
  <p v-if="error && !cur" class="form-err" role="alert">{{ error }}</p>
  <template v-if="users">
    <dl class="figures">
      <div><dt>Tổng số tài khoản</dt><dd>{{ users.length }}</dd></div>
      <div><dt>Đăng nhập trong 7 ngày qua</dt><dd>{{ recent }}</dd></div>
      <div><dt>Đang bị khóa</dt><dd>{{ users.filter(u => u.locked).length }}</dd></div>
    </dl>
    <input v-model="q" class="search" type="search" placeholder="Tìm theo email…" aria-label="Tìm theo email">
    <div class="card grid-t"><table>
      <thead><tr><th>Email</th><th>Trạng thái</th><th>Đăng ký</th><th>Đăng nhập cuối</th><th>Ngày học</th><th>Bài đã làm</th><th><span class="visually-hidden">Thao tác</span></th></tr></thead>
      <tbody><tr v-for="u in shown" :key="u.id">
        <td class="main"><b>{{ u.email }}</b></td>
        <td><span class="tag" :class="{ live: !u.locked, off: u.locked }">{{ u.locked ? 'Đã khóa' : u.admin ? 'Admin' : 'Hoạt động' }}</span></td>
        <td>{{ day(u.created_at) }}</td><td>{{ day(u.last_sign_in_at) }}</td><td>{{ u.days }}</td><td>{{ u.exercises }}</td>
        <td><button class="btn ghost" type="button" :aria-label="'Quản lý ' + u.email" @click="manage(u)">Quản lý</button></td>
      </tr></tbody>
    </table><p v-if="!shown.length" class="mute">Không tìm thấy.</p></div>
  </template>
  <Skeleton v-else-if="busy" :count="5" />
  <div v-else class="actions"><button class="btn" type="button" @click="load">Thử lại</button></div>

  <dialog ref="dlg" class="sheet" aria-labelledby="user-h" @close="closed" @click.self="dlg.close()">
    <template v-if="cur">
      <h2 id="user-h">{{ cur.email }}</h2>
      <p class="mute small">Đăng ký {{ day(cur.created_at) }}, đã học {{ cur.days }} ngày, làm {{ cur.exercises }} bài tập.</p>
      <p v-if="error" class="form-err" role="alert">{{ error }}</p>
      <div v-if="issued" class="issued" role="status">
        <p>Mật khẩu mới: <code>{{ issued.password }}</code></p>
        <p class="mute small">Chỉ hiện một lần. Hãy gửi riêng cho người dùng và nhắc họ đổi lại ở trang Tài khoản.</p>
        <button class="btn" type="button" @click="copy">{{ copied ? 'Đã sao chép' : 'Sao chép mật khẩu' }}</button>
      </div>
      <p v-if="cur.admin && cur.email === account.email" class="mute">Đây là tài khoản của bạn, nên không thay đổi được ở đây.</p>
      <div v-else-if="cur.admin" class="act">
        <p><b>Gỡ quyền admin</b><br><span class="mute small">Tài khoản trở lại thành người học bình thường. Phải gỡ quyền trước khi khóa hoặc xóa.</span></p>
        <button class="btn ghost" type="button" :disabled="busy" @click="twice('a', () => setAdmin(cur.id, false))">{{ sure === 'a' ? 'Bấm lần nữa để gỡ' : 'Gỡ quyền' }}</button>
      </div>
      <template v-else>
        <div class="act">
          <p><b>Đặt lại mật khẩu</b><br><span class="mute small">Tạo mật khẩu mới và đăng xuất mọi máy.</span></p>
          <button class="btn ghost" type="button" :disabled="busy" @click="twice('p', () => resetPassword(cur))">{{ sure === 'p' ? 'Bấm lần nữa' : 'Đặt lại' }}</button>
        </div>
        <div class="act">
          <p><b>{{ cur.locked ? 'Mở khóa' : 'Khóa tài khoản' }}</b><br><span class="mute small">{{ cur.locked ? 'Cho đăng nhập trở lại.' : 'Không đăng nhập được nữa. Máy đang mở có thể còn dùng được tối đa khoảng 1 giờ.' }}</span></p>
          <button class="btn ghost" type="button" :disabled="busy" @click="run(() => setLocked(cur.id, !cur.locked))">{{ cur.locked ? 'Mở khóa' : 'Khóa' }}</button>
        </div>
        <div class="act">
          <p><b>Cấp quyền admin</b><br><span class="mute small">Được sửa bài học và quản lý mọi người dùng.</span></p>
          <button class="btn ghost" type="button" :disabled="busy" @click="twice('a', () => setAdmin(cur.id, true))">{{ sure === 'a' ? 'Bấm lần nữa' : 'Cấp quyền' }}</button>
        </div>
        <div class="act">
          <p><b>Xóa tài khoản</b><br><span class="mute small">Mất cả tài khoản lẫn tiến độ, không khôi phục được.</span></p>
          <button class="btn ghost danger" type="button" :disabled="busy" @click="twice('d', async () => { await deleteUser(cur.id); dlg.close(); })">{{ sure === 'd' ? 'Bấm lần nữa để xóa' : 'Xóa' }}</button>
        </div>
      </template>
    </template>
    <button class="btn ghost close" type="button" @click="dlg.close()">Đóng</button>
  </dialog>
</template>
