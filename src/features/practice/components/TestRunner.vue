<script setup>
import { computed, nextTick, reactive, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useProgressStore } from '../../../shared/store.js';
import { fx } from '../../../shared/fx.js';
import { SIZE, answered, blankAttempt, countItems, drawKeys, html, isRight, loadAttempt, questionsOf, saveAttempt } from '../lib/test.js';

const props = defineProps({ test: Object, part: String });
const S = useProgressStore(), router = useRouter();
const { test } = props, id = test.id;
const at = reactive(loadAttempt(id));
watch(at, v => saveAttempt(id, v));

// chỉ các câu được rút cho lượt này, đánh số liên tục qua các phần
const secs = computed(() => {
  let n = 0;
  return test.sections.map(s => ({ ...s, qs: questionsOf(s).filter(q => at.pick.includes(q.key)).map(q => ({ ...q, n: ++n })) }));
});
const qs = computed(() => secs.value.flatMap(s => s.qs));
const total = computed(() => qs.value.length);
const nFilled = computed(() => qs.value.filter(q => answered(at.a[q.key])).length);
const nRight = computed(() => qs.value.filter(q => isRight(q, at.a[q.key])).length);
const pct = computed(() => Math.round(nRight.value / (total.value || 1) * 100));

// màn chọn phần và số câu: khi chưa có lượt nào (hoặc admin đã đổi hết câu của lượt cũ), hoặc đến từ trang Tiến độ mà không có bài làm dở
const parts = test.sections.filter(s => s.items.length);
const part = ref(parts.some(s => s.title === props.part) ? props.part : ''), size = ref(SIZE);
const setup = ref(!qs.value.length || (!!part.value && (at.done || !nFilled.value)));
const avail = computed(() => countItems({ sections: parts.filter(s => !part.value || s.title === part.value) }));
const sizes = computed(() => [...[10, SIZE].filter(n => n < avail.value), avail.value]);
const chosen = computed(() => sizes.value.find(n => n >= size.value) ?? avail.value);

function begin(next) {
  Object.assign(at, blankAttempt(), next);
  setup.value = warn.value = drop.value = onlyWrong.value = false;
  nextTick(() => { window.scrollTo(0, 0); if (props.part) router.replace(`/luyen-tap/bai-test/${id}`); }); // bỏ ?phan để tải lại trang thì vào thẳng bài đang làm
}
const start = () => begin({ pick: drawKeys(test, chosen.value, part.value), part: part.value });
const redo = () => begin({ pick: qs.value.filter(q => !isRight(q, at.a[q.key])).map(q => q.key), redo: true });
const drop = ref(false);
function choose() {
  if (!at.done && nFilled.value && !drop.value) { drop.value = true; return; }
  if (!at.done) Object.assign(at, blankAttempt());
  setup.value = true; warn.value = drop.value = false;
  nextTick(() => window.scrollTo(0, 0));
}

const warn = ref(false), onlyWrong = ref(false);
const shown = computed(() => secs.value
  .map(s => ({ ...s, qs: s.qs.filter(q => !at.done || !onlyWrong.value || !isRight(q, at.a[q.key])) }))
  .filter(s => s.qs.length || (s.type === 'text' && !at.part && !at.redo)));

function submit() {
  if (nFilled.value < total.value && !warn.value) { warn.value = true; return; }
  at.done = true; warn.value = false;
  const did = qs.value.filter(q => answered(at.a[q.key])), bad = did.filter(q => !isRight(q, at.a[q.key]));
  // làm lại câu vừa xem đáp án thì không tính vào điểm và không tính là đã nhớ từ
  if (at.redo) S.markDay();
  else {
    const sum = {};
    for (const s of secs.value) for (const q of s.qs) if (did.includes(q)) { const p = sum[s.title] ??= { r: 0, n: 0 }; p.n++; if (!bad.includes(q)) p.r++; }
    S.saveTestResult(id, at.part ? null : pct.value, sum);
    for (const q of did) if (q.flag && !bad.includes(q)) S.flagRight(q.accept[0]);
  }
  const before = new Set(S.due());
  for (const q of bad) if (q.flag) S.flagWrong(q.flag);
  at.words = S.due().filter(t => !before.has(t)).length;
  fx.finish(pct.value);
  window.scrollTo(0, 0);
}
function toFirstEmpty() {
  warn.value = false;
  document.getElementById('q-' + qs.value.find(q => !answered(at.a[q.key])).n)?.scrollIntoView({ block: 'center' });
}
function optClass(q, o) {
  const mine = at.a[q.key] === o;
  if (!at.done) return { sel: mine };
  return { ok: o === q.accept[0], bad: mine && o !== q.accept[0] };
}
</script>

<template>
  <h2 class="page-h">{{ test.title }}: {{ test.vi }}</h2>

  <form v-if="setup" class="card test-setup" @submit.prevent="start">
    <label for="t-part"><b>Phần muốn làm</b></label>
    <select id="t-part" v-model="part" class="input">
      <option value="">Cả đề ({{ countItems(test) }} câu)</option>
      <option v-for="s in parts" :key="s.title" :value="s.title">{{ s.title }} ({{ s.items.length }} câu)</option>
    </select>
    <div role="group" aria-labelledby="t-size">
      <b id="t-size">Số câu</b>
      <div class="seg"><button v-for="n in sizes" :key="n" type="button" :aria-pressed="n === chosen" @click="size = n">{{ n === avail ? `Tất cả ${n} câu` : n + ' câu' }}</button></div>
    </div>
    <p v-if="part" class="mute small">Luyện một phần không tính vào điểm cao nhất của đề, chỉ tính vào kết quả phần đó ở trang Tiến độ.</p>
    <div class="actions"><button class="btn">Bắt đầu</button><button v-if="at.done" type="button" class="btn ghost" @click="setup = false">Xem lại bài vừa nộp</button></div>
  </form>

  <template v-else>
  <p v-if="at.redo || at.part" class="mute">{{ at.redo ? 'Làm lại các câu sai' : 'Phần: ' + at.part }}</p>
  <p v-if="part && part !== at.part && !at.done" class="mute">Bạn đang làm dở lượt này. Nộp bài hoặc bấm "Chọn lại phần và số câu" ở cuối trang để luyện phần {{ part }}.</p>
  <div v-if="at.done" class="card result">
    <div class="big">{{ pct }}%</div>
    <p>Đúng {{ nRight }}/{{ total }} câu{{ nFilled < total ? `, bỏ trống ${total - nFilled} câu` : '' }}.{{ at.redo || at.part ? '' : ` Điểm cao nhất: ${S.ex[id]?.best ?? pct}%.` }}</p>
    <p v-if="at.words">Đã thêm {{ at.words }} từ vào <RouterLink to="/luyen-tap/flashcard?review=1">Ôn tập hôm nay</RouterLink>.</p>
    <div class="actions">
      <button v-if="nRight < total" class="btn" @click="redo">Làm lại {{ total - nRight }} câu sai</button>
      <button class="btn" :class="{ ghost: nRight < total }" @click="choose">Làm lượt mới</button>
    </div>
  </div>
  <label v-if="at.done && nRight < total" class="test-only"><input v-model="onlyWrong" type="checkbox"> Chỉ hiện câu sai</label>

  <section v-for="s in shown" :key="s.title">
    <div class="sec-h"><h2>{{ s.title }}</h2></div>
    <p class="mute">{{ s.vi }}</p>

    <details v-if="s.passage?.length" class="card test-pass">
      <summary>Xem đoạn văn</summary>
      <p v-for="(p, n) in s.passage" :key="n" v-html="html(p)"></p>
    </details>

    <template v-if="s.type === 'text'">
      <textarea v-model="at.a[s.title + '|text']" class="input" rows="9" :readonly="at.done" aria-label="Bản dịch của bạn" placeholder="Bản dịch của bạn"></textarea>
      <div v-if="at.done && s.sample?.length" class="fb ok"><b>Bản dịch gợi ý</b><p v-for="(p, n) in s.sample" :key="n">{{ p }}</p></div>
    </template>

    <ol v-else class="test-qs">
      <li v-for="q in s.qs" :id="'q-' + q.n" :key="q.key" class="card" role="group" :aria-labelledby="'t-' + q.n">
        <div :id="'t-' + q.n" class="q"><span class="mute">{{ q.n }}.</span> <span v-html="q.html"></span></div>
        <div v-if="q.opts" class="opts">
          <button v-for="(o, n) in q.opts" :key="n" class="opt" :class="optClass(q, o)" :aria-pressed="at.a[q.key] === o" :disabled="at.done" @click="at.a[q.key] = o">
            <span class="k">{{ 'ABCD'[n] }}</span><span>{{ o }}</span>
          </button>
        </div>
        <input v-else v-model="at.a[q.key]" class="input" :class="at.done && (isRight(q, at.a[q.key]) ? 'ok' : 'bad')" :disabled="at.done"
          autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Nhập đáp án" :aria-labelledby="'t-' + q.n">
        <div v-if="at.done" class="fb" :class="isRight(q, at.a[q.key]) ? 'ok' : 'bad'">
          <b>{{ isRight(q, at.a[q.key]) ? 'Chính xác!' : answered(at.a[q.key]) ? 'Chưa đúng.' : 'Bạn bỏ trống câu này.' }}</b>
          <template v-if="!isRight(q, at.a[q.key])">Đáp án: <strong>{{ q.accept[0] }}</strong>. </template>{{ q.why }}
        </div>
      </li>
    </ol>
  </section>

  <div v-if="!at.done" class="actions"><button class="btn ghost" @click="choose">{{ drop ? 'Bấm lần nữa để bỏ bài đang làm' : 'Chọn lại phần và số câu' }}</button></div>

  <div v-if="!at.done" class="test-dock">
  <div v-if="warn" class="fb bad" role="alert">
    <b>Còn {{ total - nFilled }} câu chưa làm</b>Câu bỏ trống tính là sai.
    <div class="actions"><button class="btn" @click="toFirstEmpty">Đến câu chưa làm</button><button class="btn ghost" @click="submit">Vẫn nộp bài</button></div>
  </div>
  <template v-else>
    <span>Đã làm {{ nFilled }}/{{ total }}</span>
    <div class="bar"><i :style="{ width: nFilled / total * 100 + '%' }"></i></div>
    <button class="btn" @click="submit">Nộp bài</button>
  </template>
  </div>
  </template>
</template>
