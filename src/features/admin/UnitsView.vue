<script setup>
import { computed, ref } from 'vue';
import { useContentStore } from '../../shared/content.js';
import Skeleton from '../../shared/components/Skeleton.vue';
import { listDrafts } from './api.js';
const content = useContentStore();
const drafts = ref([]), failed = ref(false);
function load() {
  content.load(); // lấy bản mới nhất, kể cả sau khi vừa lưu
  failed.value = false;
  listDrafts().then(d => { drafts.value = d; }, e => { console.error(e); failed.value = true; });
}
load();
// bài đã đăng giữ nguyên thông tin đang đăng; bài chỉ có nháp thì lấy từ nháp
const list = computed(() => {
  const live = content.units.map(u => ({ u, tag: drafts.value.some(d => d.id === u.id) ? 'Có bản nháp' : '' }));
  const fresh = drafts.value.filter(d => !content.units.some(u => u.id === d.id)).map(u => ({ u, tag: 'Nháp, chưa đăng' }));
  return [...live, ...fresh];
});
</script>

<template>
  <div class="sec-h"><h2>Bài học</h2><RouterLink class="btn" to="/quan-tri/bai-hoc/moi">Thêm bài học</RouterLink></div>
  <Skeleton v-if="content.status === 'loading'" />
  <template v-else-if="content.status === 'error'">
    <p>Không tải được bài học.</p>
    <div class="actions"><button class="btn ghost" type="button" @click="load">Thử lại</button></div>
  </template>
  <p v-if="failed" class="form-err" role="alert">Không tải được các bản nháp. Tải lại trang để thử lại.</p>
  <div v-if="content.status === 'ready'" class="card" style="padding:var(--space-2xs)">
    <button v-for="{ u, tag } in list" :key="u.id" class="exrow" type="button" @click="$router.push(`/quan-tri/bai-hoc/${u.id}`)">
      <span class="ti"><b>{{ u.position }}. {{ u.vi || 'Chưa đặt tên' }}</b> <span v-if="tag" class="tag">{{ tag }}</span><br><span class="mute small">{{ u.title }}</span></span>
      <span class="mute small">{{ u.vocab.length }} từ, {{ u.ex.length }} bài tập</span>
    </button>
  </div>
</template>
