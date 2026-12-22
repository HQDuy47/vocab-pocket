<script setup>
import { ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAccountStore } from '../../shared/account.js';
import { setWelcomed } from '../../shared/welcome.js';
import BackButton from '../../shared/components/BackButton.vue';
import LoginForm from './components/LoginForm.vue';

const account = useAccountStore(), route = useRoute(), router = useRouter();
const warn = ref(null);
function enter() { setWelcomed(); router.replace(route.query.next || '/hoc'); }
watch(() => account.email, e => { if (e) enter(); }, { immediate: true });
</script>

<template>
  <div class="login">
    <BackButton label="Giới thiệu" :to="{ path: '/gioi-thieu', query: route.query }" />
    <LoginForm />
    <p class="or mute small">hoặc</p>
    <button class="btn ghost" type="button" @click="warn.showModal()">Dùng thử với tư cách khách</button>
    <dialog ref="warn" class="sheet" aria-labelledby="guest-h" @click.self="warn.close()">
      <h2 id="guest-h">Tiến độ sẽ không được đồng bộ</h2>
      <ul>
        <li>Tiến độ chỉ lưu trên trình duyệt này, không xem được trên máy khác.</li>
        <li>Xóa dữ liệu trình duyệt hoặc đổi máy là mất hết tiến độ.</li>
        <li>Bạn có thể đăng nhập bất cứ lúc nào. Tiến độ đã học trên máy này sẽ được gộp vào tài khoản.</li>
      </ul>
      <button class="btn" type="button" @click="warn.close()">Quay lại đăng nhập</button>
      <button class="btn ghost" type="button" @click="enter">Vẫn tiếp tục với tư cách khách</button>
    </dialog>
  </div>
</template>
