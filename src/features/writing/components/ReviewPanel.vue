<script setup>
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { dayStr } from '../../../shared/utils.js';
import { S, markDay } from '../../../shared/store.js';
import { countWords, usedTerm, highlight } from '../lib/text.js';

const props = defineProps({ uid: String, w: Object, text: String });
const emit = defineEmits(['edit']);
const router = useRouter();

const crit = [['Nội dung', 'Trả lời đủ các ý của đề'], ['Ngữ pháp', 'Câu đúng ngữ pháp, chia động từ đúng'], ['Thuật ngữ', 'Dùng đúng thuật ngữ chuyên ngành'], ['Mạch lạc', 'Ý sắp xếp rõ ràng, có từ nối']];
const sc = ref([0, 0, 0, 0]), saved = ref(false);
const all = computed(() => sc.value.every(Boolean));
const score = computed(() => +(sc.value.reduce((a, c) => a + c, 0) / 2).toFixed(1));
const text = props.text; // giữ bản đã nộp: bản nháp bị xóa khi lưu
const used = props.w.terms.filter(t => usedTerm(text, t)).length;

function save() {
  S.writing.push({ id: props.w.id, u: props.uid, title: props.w.title, at: dayStr(), words: countWords(text), sc: sc.value.slice(), score: score.value, text });
  delete S.drafts[props.w.id]; markDay();
  saved.value = true;
  setTimeout(() => router.push('/tien-do'), 500);
}
</script>

<template>
  <button class="back" @click="emit('edit')">‹ Bài viết</button>
  <h2 style="font-size:clamp(22px,4vw,30px);margin-bottom:6px">So sánh với bài mẫu</h2>
  <p class="mute" style="margin-top:0">{{ countWords(text) }} từ · dùng {{ used }}/{{ w.terms.length }} thuật ngữ gợi ý. Thuật ngữ được tô xanh.</p>
  <div class="cmp">
    <div><h3 style="margin-bottom:8px">Bài của bạn</h3><div class="card" v-html="highlight(text, w.terms)"></div></div>
    <div><h3 style="margin-bottom:8px">Bài mẫu <span class="tag chk">cần kiểm tra</span></h3><div class="card" v-html="highlight(w.model, w.terms)"></div></div>
  </div>
  <h3 style="margin:24px 0 10px">Tự chấm điểm</h3>
  <div class="rub card">
    <div v-for="(c, k) in crit" :key="k" class="r">
      <span><b>{{ c[0] }}</b> <span class="mute small">{{ c[1] }}</span></span>
      <div class="sc">
        <button v-for="n in 5" :key="n" :aria-pressed="sc[k] === n" :aria-label="`${c[0]} ${n} điểm`" @click="sc[k] = n">{{ n }}</button>
      </div>
    </div>
    <p style="margin:0">Tổng: <b style="font-size:22px;color:var(--teal)">{{ all ? score : '–' }}</b> <span class="mute">/ 10</span></p>
  </div>
  <div class="actions">
    <button class="btn" :disabled="!all || saved" @click="save">{{ saved ? 'Đã lưu' : 'Lưu kết quả' }}</button>
    <button class="btn ghost" @click="emit('edit')">Sửa lại bài</button>
  </div>
</template>
