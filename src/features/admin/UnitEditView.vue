<script setup>
import { computed, nextTick, onBeforeUnmount, ref } from 'vue';
import { onBeforeRouteLeave, useRouter } from 'vue-router';
import { useContentStore } from '../../shared/content.js';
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
const saved = ref(''), done = ref('');
const dirty = computed(() => !!u.value && JSON.stringify(u.value) !== saved.value);
const tab = ref('info'), pick = ref(0); // pick: bài tập đang mở
const tabs = computed(() => [['info', 'Thông tin'], ['vocab', 'Từ vựng', u.value.vocab.length], ['build', 'Ghép từ', u.value.build.length], ['read', 'Bài đọc'], ['ex', 'Bài tập', u.value.ex.length], ['intro', 'Giới thiệu', u.value.intro.length]]);

async function load() {
  state.value = 'loading';
  try {
    const [posted, d] = isNew ? [] : await Promise.all([getUnit(props.id), getDraft(props.id)]);
    live.value = !!posted; draft.value = !!d;
    const unit = isNew ? newUnit(Math.max(0, ...content.units.map(x => x.position)) + 1) : d ?? posted;
    if (!unit) { state.value = 'missing'; return; }
    unit.intro ??= []; unit.examples ??= [];
    u.value = unit; saved.value = JSON.stringify(unit); state.value = 'ready';
  } catch (e) { console.error(e); state.value = 'error'; }
}
load();

async function run(work, after) {
  busy.value = true; failed.value = done.value = '';
  const now = JSON.stringify(u.value);
  try { await work(); saved.value = now; after(); }
  catch (e) { console.error(e); failed.value = 'Chưa lưu được thay đổi. Kiểm tra mạng rồi thử lại.'; }
  busy.value = false;
}
const toList = () => router.push('/quan-tri/bai-hoc');
// ở lại trang sau khi lưu; bài mới thì đổi link để tải lại trang vẫn mở đúng bài
function stay(text) { done.value = text; problems.value = []; if (props.id === 'moi') router.replace('/quan-tri/bai-hoc/' + u.value.id); }
const asDraft = () => run(() => saveDraft(u.value), () => { draft.value = true; stay('Đã lưu nháp.'); });
function publish() {
  const unit = cleanUnit(u.value);
  problems.value = unitProblems(unit); done.value = '';
  if (!problems.value.length) run(() => publishUnit(unit), () => { live.value = true; draft.value = false; stay('Đã đăng. Người học thấy ngay từ lần mở app tới.'); });
}
// mở đúng chỗ có lỗi, dựa vào phần đầu câu do unitProblems viết
async function show(p) {
  tab.value = [['Từ vựng', 'vocab'], ['Ghép từ', 'build'], ['Bài đọc', 'read'], ['Bài tập', 'ex'], ['Giới thiệu', 'intro'], ['Ví dụ', 'intro']].find(([k]) => p.startsWith(k))?.[1] ?? 'info';
  const ex = p.match(/^Bài tập (\d+)/), row = p.match(/dòng (\d+)/);
  if (ex) pick.value = ex[1] - 1;
  await nextTick();
  const lists = document.querySelectorAll('.editor .rows');
  const el = row && lists[p.startsWith('Ví dụ') ? 1 : 0]?.querySelectorAll('.erow')[row[1] - 1];
  el?.scrollIntoView({ block: 'center' }); el?.querySelector('.input')?.focus({ preventScroll: true });
}
function addExercise() { u.value.ex.push(newExercise(u.value.id, type.value)); pick.value = u.value.ex.length - 1; }
function dropExercise() { u.value.ex.splice(pick.value, 1); pick.value = Math.max(0, pick.value - 1); }
// bấm lần đầu chỉ hỏi lại, bấm lần hai mới xóa
function twice(key, work) { if (sure.value === key) { sure.value = null; work(); } else sure.value = key; }
// app coi bảng bài học rỗng là lỗi tải, nên không cho xóa bài cuối cùng
const canDelete = computed(() => live.value && content.units.length > 1);

onBeforeRouteLeave(() => !dirty.value || confirm('Bỏ các thay đổi chưa lưu?'));
const warn = e => { if (dirty.value) e.preventDefault(); };
addEventListener('beforeunload', warn);
onBeforeUnmount(() => removeEventListener('beforeunload', warn));
</script>

<template>
  <p class="crumb small"><RouterLink to="/quan-tri/bai-hoc">Bài học</RouterLink> / {{ u ? u.vi || 'Bài học mới' : '…' }}</p>
  <Skeleton v-if="state === 'loading'" cards :count="4" />
  <p v-else-if="state === 'missing'" class="mute">Không tìm thấy bài học.</p>
  <template v-else-if="state === 'error'">
    <p>Không tải được bài học.</p>
    <div class="actions"><button class="btn" type="button" @click="load">Thử lại</button></div>
  </template>
  <form v-else class="editor" novalidate @submit.prevent>
    <div class="abar stick">
      <div class="head">
        <h1>{{ u.vi || 'Bài học mới' }}</h1>
        <span class="tag" :class="{ live: live && !draft }">{{ draft ? (live ? 'Có bản nháp' : 'Nháp, chưa đăng') : live ? 'Đã đăng' : 'Chưa lưu' }}</span>
        <span v-if="dirty" class="small mute">Có thay đổi chưa lưu</span>
        <span v-else-if="done" class="small mute" role="status">{{ done }}</span>
      </div>
      <button class="btn ghost" type="button" :disabled="busy" @click="asDraft">Lưu nháp</button>
      <button class="btn" type="button" :disabled="busy" @click="publish">{{ busy ? 'Đang lưu…' : 'Đăng' }}</button>
    </div>
    <p v-if="failed" class="form-err" role="alert">{{ failed }}</p>
    <div v-if="problems.length" class="card probs" role="alert">
      <p class="form-err">Chưa đăng. Cần sửa {{ problems.length }} chỗ, bấm vào từng dòng để đến đúng chỗ:</p>
      <ul><li v-for="p in problems" :key="p"><button type="button" @click="show(p)">{{ p }}</button></li></ul>
    </div>

    <div class="tabbar">
      <button v-for="[k, label, n] in tabs" :key="k" type="button" :aria-pressed="tab === k" @click="tab = k">{{ label }} <span v-if="n != null" class="mute">{{ n }}</span></button>
    </div>

    <div v-if="tab === 'info'" class="card stack">
      <div class="ecols">
        <label><span class="small">Tên tiếng Việt</span><input v-model="u.vi" class="input"></label>
        <label><span class="small">Tên tiếng Anh</span><input v-model="u.title" class="input"></label>
        <label><span class="small">Nguồn</span><input v-model="u.src" class="input"></label>
        <label><span class="small">Thứ tự</span><input v-model.number="u.position" class="input" type="number" step="1"></label>
      </div>
      <div v-if="draft" class="act">
        <p><b>Bỏ bản nháp</b><br><span class="mute small">{{ live ? 'Quay về bản đã đăng mà người học đang thấy.' : 'Bài này chưa đăng, nên bỏ nháp là mất hẳn.' }}</span></p>
        <button class="btn ghost danger" type="button" :disabled="busy" @click="twice('draft', () => run(() => deleteDraft(u.id), toList))">{{ sure === 'draft' ? 'Bấm lần nữa để bỏ' : 'Bỏ bản nháp' }}</button>
      </div>
      <div v-if="canDelete" class="act">
        <p><b>Xóa bài học</b><br><span class="mute small">Người học không còn thấy bài này nữa. Không khôi phục được.</span></p>
        <button class="btn ghost danger" type="button" :disabled="busy" @click="twice('unit', () => run(() => deleteUnit(u.id), toList))">{{ sure === 'unit' ? 'Bấm lần nữa để xóa hẳn' : 'Xóa bài học' }}</button>
      </div>
    </div>

    <div v-else-if="tab === 'vocab'" class="card stack">
      <p class="mute small">Đổi tên một thuật ngữ thì lịch ôn của từ đó bắt đầu lại từ đầu với mọi người học.</p>
      <RowsEditor key="vocab" :rows="u.vocab" :cols="COLS.vocab" />
    </div>
    <div v-else-if="tab === 'build'" class="card stack">
      <p class="mute small">Dùng cho trò Ghép từ và Mổ xẻ từ trong mục Luyện tập.</p>
      <RowsEditor key="build" :rows="u.build" :cols="COLS.build" />
    </div>
    <div v-else-if="tab === 'read'" class="card stack">
      <div class="ecols">
        <label><span class="small">Tên bài đọc</span><input v-model="u.reading.title" class="input"></label>
        <label><span class="small">Nguồn</span><input v-model="u.reading.src" class="input"></label>
      </div>
      <label><span class="small">Nội dung, mỗi dòng là một đoạn</span>
        <textarea class="input" rows="10" :value="u.reading.text.join('\n')" @input="u.reading.text = $event.target.value.split('\n')"></textarea></label>
    </div>
    <div v-else-if="tab === 'intro'" class="card stack">
      <p class="mute small">Không bắt buộc. Hiện ở đầu tab Từ vựng của bài học.</p>
      <RowsEditor key="intro" :rows="u.intro" :cols="COLS.intro" />
      <h2>Ví dụ</h2>
      <RowsEditor key="examples" :rows="u.examples" :cols="COLS.examples" />
    </div>
    <div v-else class="split">
      <div class="card exlist">
        <button v-for="(e, i) in u.ex" :key="e.id" type="button" :aria-pressed="i === pick" @click="pick = i; sure = null">{{ e.title || 'Bài mới' }}<br><span class="mute small">{{ TYPES[e.type] }}, {{ rowsOf(e).length }} câu</span></button>
        <select v-model="type" class="input" aria-label="Dạng bài tập mới"><option v-for="(label, k) in TYPES" :key="k" :value="k">{{ label }}</option></select>
        <button class="btn ghost" type="button" @click="addExercise">Thêm bài tập</button>
      </div>
      <div v-if="u.ex[pick]" :key="u.ex[pick].id" class="card stack">
        <div class="ecols">
          <label><span class="small">Tên bài</span><input v-model="u.ex[pick].title" class="input"></label>
          <label><span class="small">Hướng dẫn tiếng Việt</span><input v-model="u.ex[pick].vi" class="input"></label>
        </div>
        <RowsEditor :rows="rowsOf(u.ex[pick])" :cols="COLS[u.ex[pick].type]" />
        <div class="act">
          <p><b>Xóa bài tập này</b><br><span class="mute small">Chỉ có hiệu lực sau khi bạn lưu nháp hoặc đăng.</span></p>
          <button class="btn ghost danger" type="button" @click="twice('ex', dropExercise)">{{ sure === 'ex' ? 'Bấm lần nữa để xóa' : 'Xóa bài tập' }}</button>
        </div>
      </div>
      <p v-else class="card mute">Chưa có bài tập. Chọn dạng bài rồi bấm Thêm bài tập.</p>
    </div>
  </form>
</template>
