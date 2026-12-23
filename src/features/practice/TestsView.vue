<script setup>
import { ref } from 'vue';
import { useProgressStore } from '../../shared/store.js';
import BackButton from '../../shared/components/BackButton.vue';
import Skeleton from '../../shared/components/Skeleton.vue';
import { countItems, loadAttempt, loadTests } from './lib/test.js';

const S = useProgressStore();
const rows = ref([]), state = ref('loading'); // loading | ready | error
async function load() {
  state.value = 'loading';
  try { rows.value = (await loadTests()).map(t => ({ ...t, total: countItems(t), at: loadAttempt(t.id) })); state.value = 'ready'; }
  catch (e) { console.error(e); state.value = 'error'; }
}
load();
const status = t => t.at.done ? 'Đã nộp, bấm để xem lại' : Object.keys(t.at.a).length ? 'Đang làm dở, bấm để làm tiếp' : '';
</script>

<template>
  <BackButton label="Luyện tập" to="/luyen-tap" />
  <h2 class="page-h">Bài test</h2>
  <p class="mute">Làm cả đề hoặc luyện từng phần, mỗi lượt rút câu ngẫu nhiên. Nộp bài để xem điểm và đáp án. Bài làm dở được lưu trên máy này.</p>
  <Skeleton v-if="state === 'loading'" cards />
  <template v-else-if="state === 'error'">
    <p>Không tải được bài test. Kiểm tra mạng rồi thử lại.</p>
    <div class="actions"><button class="btn" @click="load">Thử lại</button></div>
  </template>
  <p v-else-if="!rows.length">Chưa có bài test nào.</p>
  <div v-else class="games" style="margin-top:var(--space-md)">
    <button v-for="t in rows" :key="t.id" class="game" @click="$router.push(`/luyen-tap/bai-test/${t.id}`)">
      <h3>{{ t.title }}</h3>
      <b>{{ t.vi }}</b>
      <span class="mute">{{ t.total }} câu, {{ t.sections.filter(s => s.items.length).length }} phần{{ S.ex[t.id]?.n ? '. Điểm cao nhất: ' + S.ex[t.id].best + '%' : '' }}</span>
      <span v-if="status(t)" class="tag" style="align-self:start">{{ status(t) }}</span>
    </button>
  </div>
</template>
