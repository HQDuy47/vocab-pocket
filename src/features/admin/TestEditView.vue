<script setup>
import { computed, nextTick, onBeforeUnmount, ref } from 'vue';
import { onBeforeRouteLeave, useRouter } from 'vue-router';
import Skeleton from '../../shared/components/Skeleton.vue';
import RowsEditor from './components/RowsEditor.vue';
import { deleteTest, getTest, listTests, saveTest } from './api.js';
import { COLS, TYPES, cleanTest, newSection, newTest, testProblems } from './lib/test.js';

const props = defineProps({ id: String });
const router = useRouter(), isNew = props.id === 'moi';
const t = ref(null), state = ref('loading'); // loading | ready | missing | error
const stored = ref(!isNew), saved = ref(''), done = ref(''), failed = ref(''), busy = ref(false);
const problems = ref([]), sure = ref(null), type = ref('mcq');
const tab = ref(isNew ? 'info' : 'sec'), pick = ref(0); // pick: phần đang mở
const dirty = computed(() => !!t.value && JSON.stringify(t.value) !== saved.value);
const sec = computed(() => t.value.sections[pick.value]);

async function load() {
  state.value = 'loading';
  try {
    const x = isNew ? newTest(Math.max(0, ...(await listTests()).map(x => x.position)) + 1) : await getTest(props.id);
    if (!x) { state.value = 'missing'; return; }
    t.value = x; saved.value = JSON.stringify(x); state.value = 'ready';
  } catch (e) { console.error(e); state.value = 'error'; }
}
load();

async function run(work, after) {
  busy.value = true; failed.value = done.value = '';
  try { await work(); after(); }
  catch (e) { console.error(e); failed.value = 'Chưa lưu được thay đổi. Kiểm tra mạng rồi thử lại.'; }
  busy.value = false;
}
// bản nháp lưu nguyên trạng; bản đăng thì phải sạch và không còn lỗi
function save(published, text) {
  const now = JSON.stringify(t.value), out = { ...(published ? cleanTest(t.value) : t.value), published };
  problems.value = published ? testProblems(out) : []; done.value = '';
  if (problems.value.length) return;
  run(() => saveTest(out), () => {
    // chỉ đổi cờ published, để giữ lại những gì gõ thêm trong lúc chờ
    t.value.published = published; saved.value = JSON.stringify({ ...JSON.parse(now), published });
    stored.value = true; done.value = text;
    if (props.id === 'moi') router.replace('/quan-tri/bai-test/' + t.value.id);
  });
}
const remove = () => run(() => deleteTest(t.value.id), () => { saved.value = JSON.stringify(t.value); router.push('/quan-tri/bai-test'); });

// mở đúng chỗ có lỗi, dựa vào phần đầu câu do testProblems viết
async function show(p) {
  const s = p.match(/^Phần (\d+)/), row = p.match(/dòng (\d+)/);
  tab.value = s || /phần/.test(p) ? 'sec' : 'info';
  if (s) pick.value = s[1] - 1;
  await nextTick();
  const el = row && document.querySelectorAll('.editor .erow')[row[1] - 1];
  el?.scrollIntoView({ block: 'center' }); el?.querySelector('.input')?.focus({ preventScroll: true });
}
function addSection() { t.value.sections.push(newSection(type.value)); pick.value = t.value.sections.length - 1; }
function dropSection() { t.value.sections.splice(pick.value, 1); pick.value = Math.max(0, pick.value - 1); }
// bấm lần đầu chỉ hỏi lại, bấm lần hai mới làm
function twice(key, work) { if (sure.value === key) { sure.value = null; work(); } else sure.value = key; }

onBeforeRouteLeave(() => !dirty.value || confirm('Bỏ các thay đổi chưa lưu?'));
const warn = e => { if (dirty.value) e.preventDefault(); };
addEventListener('beforeunload', warn);
onBeforeUnmount(() => removeEventListener('beforeunload', warn));
</script>

<template>
  <p class="crumb small"><RouterLink to="/quan-tri/bai-test">Bài test</RouterLink> / {{ t ? t.title || 'Bài test mới' : '…' }}</p>
  <Skeleton v-if="state === 'loading'" cards :count="4" />
  <p v-else-if="state === 'missing'" class="mute">Không tìm thấy bài test.</p>
  <template v-else-if="state === 'error'">
    <p>Không tải được bài test.</p>
    <div class="actions"><button class="btn" type="button" @click="load">Thử lại</button></div>
  </template>
  <form v-else class="editor" novalidate @submit.prevent>
    <div class="abar stick">
      <div class="head">
        <h1>{{ t.title || 'Bài test mới' }}</h1>
        <span class="tag" :class="{ live: t.published }">{{ t.published ? 'Đã đăng' : stored ? 'Nháp' : 'Chưa lưu' }}</span>
        <span v-if="dirty" class="small mute">Có thay đổi chưa lưu</span>
        <span v-else-if="done" class="small mute" role="status">{{ done }}</span>
      </div>
      <button v-if="!t.published" class="btn ghost" type="button" :disabled="busy" @click="save(false, 'Đã lưu nháp.')">Lưu nháp</button>
      <button class="btn" type="button" :disabled="busy" @click="save(true, 'Đã đăng. Người học thấy ngay khi mở bài test.')">{{ busy ? 'Đang lưu…' : t.published ? 'Lưu và cập nhật' : 'Đăng' }}</button>
    </div>
    <p v-if="failed" class="form-err" role="alert">{{ failed }}</p>
    <div v-if="problems.length" class="card probs" role="alert">
      <p class="form-err">Chưa đăng. Cần sửa {{ problems.length }} chỗ, bấm vào từng dòng để đến đúng chỗ:</p>
      <ul><li v-for="p in problems" :key="p"><button type="button" @click="show(p)">{{ p }}</button></li></ul>
    </div>

    <div class="tabbar">
      <button type="button" :aria-pressed="tab === 'info'" @click="tab = 'info'">Thông tin</button>
      <button type="button" :aria-pressed="tab === 'sec'" @click="tab = 'sec'">Các phần <span class="mute">{{ t.sections.length }}</span></button>
    </div>

    <div v-if="tab === 'info'" class="card stack">
      <div class="ecols">
        <label><span class="small">Tên bài test</span><input v-model="t.title" class="input"></label>
        <label><span class="small">Chủ đề</span><input v-model="t.vi" class="input"></label>
        <label><span class="small">Thứ tự</span><input v-model.number="t.position" class="input" type="number" step="1"></label>
      </div>
      <div v-if="t.published" class="act">
        <p><b>Ẩn khỏi người học</b><br><span class="mute small">Chuyển về nháp. Điểm người học đã có vẫn giữ nguyên.</span></p>
        <button class="btn ghost" type="button" :disabled="busy" @click="save(false, 'Đã ẩn, chuyển về nháp.')">Chuyển về nháp</button>
      </div>
      <div v-if="stored" class="act">
        <p><b>Xóa bài test</b><br><span class="mute small">Người học không còn thấy bài này nữa. Không khôi phục được.</span></p>
        <button class="btn ghost danger" type="button" :disabled="busy" @click="twice('test', remove)">{{ sure === 'test' ? 'Bấm lần nữa để xóa hẳn' : 'Xóa bài test' }}</button>
      </div>
    </div>

    <div v-else class="split">
      <div class="card exlist">
        <button v-for="(s, i) in t.sections" :key="i" type="button" :aria-pressed="i === pick" @click="pick = i; sure = null">{{ s.title || 'Phần mới' }}<br><span class="mute small">{{ TYPES[s.type] }}{{ s.type === 'text' ? '' : `, ${s.items.length} câu` }}</span></button>
        <select v-model="type" class="input" aria-label="Dạng của phần mới"><option v-for="(label, k) in TYPES" :key="k" :value="k">{{ label }}</option></select>
        <button class="btn ghost" type="button" @click="addSection">Thêm phần</button>
      </div>
      <div v-if="sec" :key="pick" class="card stack">
        <div class="ecols">
          <label><span class="small">Tên phần</span><input v-model="sec.title" class="input"></label>
          <label><span class="small">Hướng dẫn tiếng Việt</span><input v-model="sec.vi" class="input"></label>
        </div>
        <label><span class="small">Đoạn văn{{ sec.type === 'text' ? '' : ' (không bắt buộc)' }}, mỗi dòng là một đoạn. Chỗ trống ghi là (1) ___, câu hỏi tương ứng ghi là (1)</span>
          <textarea class="input" rows="4" :value="(sec.passage ?? []).join('\n')" @input="sec.passage = $event.target.value.split('\n')"></textarea></label>
        <label v-if="sec.type === 'text'"><span class="small">Bài mẫu, hiện sau khi nộp (không bắt buộc)</span>
          <textarea class="input" rows="4" :value="(sec.sample ?? []).join('\n')" @input="sec.sample = $event.target.value.split('\n')"></textarea></label>
        <RowsEditor v-else :rows="sec.items" :cols="COLS[sec.type]" />
        <div class="act">
          <p><b>Xóa phần này</b><br><span class="mute small">Chỉ có hiệu lực sau khi bạn lưu.</span></p>
          <button class="btn ghost danger" type="button" @click="twice('sec', dropSection)">{{ sure === 'sec' ? 'Bấm lần nữa để xóa' : 'Xóa phần' }}</button>
        </div>
      </div>
      <p v-else class="card mute">Chưa có phần nào. Chọn dạng rồi bấm Thêm phần.</p>
    </div>
  </form>
</template>
