<script setup>
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useContentStore } from '../../shared/content.js';
import { useProgressStore } from '../../shared/store.js';

const { units } = useContentStore();
const S = useProgressStore();
const { due } = S;
const props = defineProps({ uid: String });
const router = useRouter();
const d = computed(() => due(props.uid).length);
const best = computed(() => S.best[props.uid ?? 'all']);
const q = props.uid ? `?u=${props.uid}` : '';
const open = (path, extra = '') => router.push(`/luyen-tap/${path}${q}${extra && (q ? '&' : '?') + extra}`);
const choices = [[null, 'Tất cả chủ đề'], ...units.map(u => [u.id, u.vi])];
</script>

<template>
  <h2 class="page-h">Luyện tập</h2>
  <div class="seg">
    <button v-for="[id, n] in choices" :key="id ?? 'all'" :aria-pressed="(uid ?? null) === id" @click="router.replace(id ? `/luyen-tap?u=${id}` : '/luyen-tap')">{{ n }}</button>
  </div>
  <div class="games">
    <button class="game hot" @click="open('flashcard', 'review=1')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/></svg><h3>Ôn tập hôm nay</h3><span class="mute">{{ d ? d + ' từ đến hạn ôn' : 'Chưa có từ nào đến hạn. Làm bài hoặc học flashcard để thêm từ.' }}</span></button>
    <button class="game" @click="router.push('/luyen-tap/bai-test')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 13l2 2 4-4"/></svg><h3>Bài test</h3><span class="mute">Đề Minitest trên lớp, nộp bài để xem điểm và đáp án.</span></button>
    <button class="game" @click="open('flashcard')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="5" width="14" height="16" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/></svg><h3>Flashcard</h3><span class="mute">Lật thẻ, nghe phát âm, tự đánh giá nhớ hay chưa.</span></button>
    <button class="game" @click="open('ghep-tu')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2" y="8" width="6" height="8" rx="1.5"/><rect x="9" y="8" width="6" height="8" rx="1.5"/><rect x="16" y="8" width="6" height="8" rx="1.5"/></svg><h3>Ghép từ</h3><span class="mute">Ghép tiền tố, gốc từ, hậu tố thành thuật ngữ đúng.</span></button>
    <button class="game" @click="open('phau-thuat')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 4L9 15l-3 1 1-3L18 2z"/><path d="M9 15l-5 5"/><path d="M14 20h6" stroke-dasharray="2 2"/></svg><h3>Phẫu thuật từ</h3><span class="mute">Rạch thuật ngữ thành tiền tố, gốc từ, hậu tố. Cắt nhầm là mất điểm.</span></button>
    <button class="game" @click="open('giai-phau')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M7 4a2 2 0 0 0-2 3.5L16.5 19a2 2 0 1 0 3.5-2 2 2 0 1 0-2-3.5L7.5 3A2 2 0 0 0 4 5a2 2 0 0 0 3-1z"/></svg><h3>Giải phẫu</h3><span class="mute">Chỉ đúng xương, lớp da trên hình. Đúng thì sáng lên và đọc tên.</span></button>
    <button class="game" @click="open('noi-nhanh')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/></svg><h3>Nối nhanh</h3><span class="mute">Nối thuật ngữ với nghĩa tiếng Việt, tính giờ.{{ best ? ' Kỷ lục: ' + best + ' giây.' : '' }}</span></button>
  </div>
</template>
