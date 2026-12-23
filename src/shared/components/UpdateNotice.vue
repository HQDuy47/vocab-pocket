<script setup>
// Báo khi trang đã có bản mới. Cả app là một file index.html, nên ETag của file đó đổi nghĩa là vừa deploy bản khác.
import { onBeforeUnmount, onMounted, ref } from 'vue';

const EVERY = 5 * 60 * 1000;
const show = ref(false);
let known = null, last = 0, timer;
async function check() {
  if (document.hidden || Date.now() - last < 30000) return;
  last = Date.now();
  try {
    const res = await fetch(location.pathname, { method: 'HEAD', cache: 'no-store' });
    const tag = res.ok && res.headers.get('etag');
    if (!tag) return;
    if (known && tag !== known) show.value = true;
    known = tag; // bấm "Để sau" thì chỉ báo lại khi có bản mới hơn nữa
  } catch (e) {} // mất mạng: lần sau kiểm tra lại
}
const reload = () => location.reload();
onMounted(() => {
  if (!import.meta.env.PROD) return;
  check();
  timer = setInterval(check, EVERY);
  document.addEventListener('visibilitychange', check);
});
onBeforeUnmount(() => { clearInterval(timer); document.removeEventListener('visibilitychange', check); });
</script>

<template>
  <div class="update" role="status">
    <div v-if="show">
      <p><b>Đã có bản mới</b><br><span class="small">Tải lại để dùng bản mới nhất.</span></p>
      <button class="btn" type="button" @click="reload">Tải lại</button>
      <button class="later" type="button" @click="show = false">Để sau</button>
    </div>
  </div>
</template>
