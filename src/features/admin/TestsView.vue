<script setup>
import { ref } from 'vue';
import Skeleton from '../../shared/components/Skeleton.vue';
import { countItems } from '../practice/lib/test.js';
import { listTests } from './api.js';
const list = ref([]), state = ref('loading'); // loading | ready | error
async function load() {
  state.value = 'loading';
  try { list.value = await listTests(); state.value = 'ready'; } catch (e) { console.error(e); state.value = 'error'; }
}
load();
</script>

<template>
  <div class="abar"><h1>Bài test</h1><RouterLink class="btn" to="/quan-tri/bai-test/moi">Thêm bài test</RouterLink></div>
  <Skeleton v-if="state === 'loading'" />
  <template v-else-if="state === 'error'">
    <p>Không tải được bài test. Kiểm tra mạng và chắc chắn đã chạy supabase/tests.sql.</p>
    <div class="actions"><button class="btn ghost" type="button" @click="load">Thử lại</button></div>
  </template>
  <p v-else-if="!list.length" class="mute">Chưa có bài test nào.</p>
  <div v-else class="card grid-t"><table>
    <thead><tr><th>Thứ tự</th><th>Bài test</th><th>Số phần</th><th>Số câu</th><th>Trạng thái</th></tr></thead>
    <tbody><tr v-for="t in list" :key="t.id" class="go" @click="$router.push(`/quan-tri/bai-test/${t.id}`)">
      <td>{{ t.position }}</td>
      <td class="main"><RouterLink :to="`/quan-tri/bai-test/${t.id}`" @click.stop>{{ t.title || 'Chưa đặt tên' }}</RouterLink><br><span class="mute">{{ t.vi }}</span></td>
      <td>{{ t.sections.length }}</td><td>{{ countItems(t) }}</td>
      <td><span class="tag" :class="{ live: t.published }">{{ t.published ? 'Đã đăng' : 'Nháp' }}</span></td>
    </tr></tbody>
  </table></div>
</template>
