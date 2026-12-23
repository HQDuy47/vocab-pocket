<script setup>
import { computed, onBeforeUnmount, ref } from 'vue';
import { onBeforeRouteLeave, useRouter } from 'vue-router';
import { useContentStore } from '../../shared/content.js';
import BackButton from '../../shared/components/BackButton.vue';
import Skeleton from '../../shared/components/Skeleton.vue';
import RowsEditor from './components/RowsEditor.vue';
import { deleteDraft, deleteUnit, getDraft, getUnit, publishUnit, saveDraft } from './api.js';
import { COLS, TYPES, cleanUnit, newExercise, newUnit, rowsOf, unitProblems } from './lib/unit.js';

const props = defineProps({ id: String });
const content = useContentStore(), router = useRouter();
const isNew = props.id === 'moi';
const live = ref(false), draft = ref(false); // đã đăng, đang mở bản nháp
const u = ref(null), state = ref('loading'); // loading | ready | missing | error
const problems = ref([]), failed = ref(''), busy = ref(false), sure = ref(null), type = ref('mcq');
let saved = '';
const dirty = () => !!u.value && JSON.stringify(u.value) !== saved;

async function load() {
  state.value = 'loading';
  try {
    const [posted, d] = isNew ? [] : await Promise.all([getUnit(props.id), getDraft(props.id)]);
    live.value = !!posted; draft.value = !!d;
    const unit = isNew ? newUnit(Math.max(0, ...content.units.map(x => x.position)) + 1) : d ?? posted;
    if (!unit) { state.value = 'missing'; return; }
    unit.intro ??= []; unit.examples ??= [];
    u.value = unit; saved = JSON.stringify(unit); state.value = 'ready';
  } catch (e) { console.error(e); state.value = 'error'; }
}
load();

async function run(work) {
  busy.value = true; failed.value = '';
  try { await work(); saved = JSON.stringify(u.value); router.push('/quan-tri/bai-hoc'); }
  catch (e) { console.error(e); failed.value = 'Chưa lưu được thay đổi. Kiểm tra mạng rồi thử lại.'; }
  busy.value = false;
}
function save() {
  const unit = cleanUnit(u.value);
  problems.value = unitProblems(unit);
  if (!problems.value.length) run(() => publishUnit(unit));
}
// bấm lần đầu chỉ hỏi lại, bấm lần hai mới xóa
function twice(key, work) { if (sure.value === key) { sure.value = null; work(); } else sure.value = key; }
// app coi bảng bài học rỗng là lỗi tải, nên không cho xóa bài cuối cùng
const canDelete = computed(() => live.value && content.units.length > 1);

onBeforeRouteLeave(() => !dirty() || confirm('Bỏ các thay đổi chưa lưu?'));
const warn = e => { if (dirty()) e.preventDefault(); };
addEventListener('beforeunload', warn);
onBeforeUnmount(() => removeEventListener('beforeunload', warn));
</script>

<template>
  <BackButton label="Bài học" to="/quan-tri/bai-hoc" />
  <Skeleton v-if="state === 'loading'" cards :count="4" />
  <p v-else-if="state === 'missing'" class="mute">Không tìm thấy bài học.</p>
  <template v-else-if="state === 'error'">
    <p>Không tải được bài học.</p>
    <div class="actions"><button class="btn" type="button" @click="load">Thử lại</button></div>
  </template>
  <form v-else class="editor" novalidate @submit.prevent="save">
    <h2 class="page-h">{{ isNew ? 'Bài học mới' : u.vi }}</h2>
    <p v-if="draft"><span class="tag">Bản nháp</span> {{ live ? 'Người học vẫn đang thấy bản đã đăng trước đó.' : 'Người học chưa thấy bài này.' }}</p>
    <div class="card ecols">
      <label><span class="small">Tên tiếng Việt</span><input v-model="u.vi" class="input"></label>
      <label><span class="small">Tên tiếng Anh</span><input v-model="u.title" class="input"></label>
      <label><span class="small">Nguồn</span><input v-model="u.src" class="input"></label>
      <label><span class="small">Thứ tự</span><input v-model.number="u.position" class="input" type="number" step="1"></label>
    </div>

    <details class="card"><summary>Từ vựng ({{ u.vocab.length }})</summary>
      <p class="mute small">Đổi tên một thuật ngữ thì lịch ôn của từ đó bắt đầu lại từ đầu với mọi người học.</p>
      <RowsEditor :rows="u.vocab" :cols="COLS.vocab" />
    </details>
    <details class="card"><summary>Ghép từ và mổ xẻ từ ({{ u.build.length }})</summary><RowsEditor :rows="u.build" :cols="COLS.build" /></details>
    <details class="card"><summary>Giới thiệu, không bắt buộc ({{ u.intro.length }})</summary>
      <RowsEditor :rows="u.intro" :cols="COLS.intro" />
      <h3>Ví dụ trong phần giới thiệu</h3>
      <RowsEditor :rows="u.examples" :cols="COLS.examples" />
    </details>
    <details class="card"><summary>Bài đọc</summary>
      <div class="ecols">
        <label><span class="small">Tên bài đọc</span><input v-model="u.reading.title" class="input"></label>
        <label><span class="small">Nguồn</span><input v-model="u.reading.src" class="input"></label>
      </div>
      <label><span class="small">Nội dung, mỗi dòng là một đoạn</span>
        <textarea class="input" rows="10" :value="u.reading.text.join('\n')" @input="u.reading.text = $event.target.value.split('\n')"></textarea></label>
    </details>

    <div class="sec-h"><h2>Bài tập</h2></div>
    <details v-for="(e, i) in u.ex" :key="e.id" class="card"><summary>{{ i + 1 }}. {{ e.title || 'Bài mới' }} <span class="tag">{{ TYPES[e.type] }}</span></summary>
      <div class="ecols">
        <label><span class="small">Tên bài</span><input v-model="e.title" class="input"></label>
        <label><span class="small">Hướng dẫn tiếng Việt</span><input v-model="e.vi" class="input"></label>
      </div>
      <RowsEditor :rows="rowsOf(e)" :cols="COLS[e.type]" />
      <button class="btn ghost" type="button" @click="twice(e.id, () => u.ex.splice(i, 1))">{{ sure === e.id ? 'Bấm lần nữa để xóa bài tập' : 'Xóa bài tập' }}</button>
    </details>
    <div class="actions">
      <select v-model="type" class="input" aria-label="Dạng bài tập"><option v-for="(label, k) in TYPES" :key="k" :value="k">{{ label }}</option></select>
      <button class="btn ghost" type="button" @click="u.ex.push(newExercise(u.id, type))">Thêm bài tập</button>
    </div>

    <div v-if="problems.length" class="card" role="alert">
      <p class="form-err">Chưa lưu. Cần sửa {{ problems.length }} chỗ:</p>
      <ul><li v-for="p in problems" :key="p">{{ p }}</li></ul>
    </div>
    <p v-if="failed" class="form-err" role="alert">{{ failed }}</p>
    <div class="actions">
      <button class="btn" :disabled="busy">{{ busy ? 'Đang lưu…' : 'Lưu và đăng ngay' }}</button>
      <button class="btn ghost" type="button" :disabled="busy" @click="run(() => saveDraft(u))">Lưu nháp</button>
      <button v-if="draft" class="btn ghost" type="button" :disabled="busy" @click="twice('draft', () => run(() => deleteDraft(u.id)))">{{ sure === 'draft' ? 'Bấm lần nữa để bỏ nháp' : 'Bỏ bản nháp' }}</button>
      <button v-if="canDelete" class="btn ghost" type="button" :disabled="busy" @click="twice('unit', () => run(() => deleteUnit(u.id)))">{{ sure === 'unit' ? 'Bấm lần nữa để xóa hẳn' : 'Xóa bài học' }}</button>
    </div>
  </form>
</template>
