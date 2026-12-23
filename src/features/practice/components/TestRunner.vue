<script setup>
import { computed, nextTick, reactive, ref, watch } from 'vue';
import { useProgressStore } from '../../../shared/store.js';
import { fx } from '../../../shared/fx.js';
import { answered, clearAttempt, countItems, html, isRight, loadAttempt, questionsOf, saveAttempt } from '../lib/test.js';

const props = defineProps({ test: Object });
const S = useProgressStore();
const { test } = props, id = test.id;
const at = reactive(loadAttempt(id));
if (!test.sections[at.sec]) at.sec = 0; // đề đã bớt phần từ lần làm trước
watch(at, v => saveAttempt(id, v));

const total = countItems(test);
const qs = test.sections.map(questionsOf);
// số thứ tự câu chạy liên tục qua các phần
const starts = test.sections.map((s, k) => test.sections.slice(0, k).reduce((n, x) => n + x.items.length, 1));
const sec = computed(() => test.sections[at.sec]);
const count = (k, ok) => qs[k].filter(q => ok(q, at.a[q.key])).length;
const filled = computed(() => test.sections.map((s, k) => count(k, (q, v) => answered(v))));
const nFilled = computed(() => filled.value.reduce((a, b) => a + b, 0));
const right = computed(() => test.sections.map((s, k) => count(k, isRight)));
const nRight = computed(() => right.value.reduce((a, b) => a + b, 0));
const pct = computed(() => Math.round(nRight.value / (total || 1) * 100));

const warn = ref(false), onlyWrong = ref(true);
const shown = computed(() => qs[at.sec].filter(q => !at.done || !onlyWrong.value || !isRight(q, at.a[q.key])));

const top = ref(null);
const toTop = () => nextTick(() => top.value?.scrollIntoView({ block: 'start' }));
function go(k) { at.sec = k; warn.value = false; toTop(); }
function submit() {
  if (nFilled.value < total && !warn.value) { warn.value = true; return; }
  at.done = true; at.sec = 0; warn.value = false;
  S.saveExResult(id, pct.value);
  fx.finish(pct.value);
  window.scrollTo(0, 0);
}
function toFirstEmpty() {
  const k = test.sections.findIndex((s, i) => filled.value[i] < s.items.length);
  const i = qs[k].findIndex(q => !answered(at.a[q.key]));
  at.sec = k; warn.value = false;
  nextTick(() => document.getElementById(`q-${k}-${i}`)?.scrollIntoView({ block: 'center' }));
}
function again() {
  Object.assign(at, { a: {}, sec: 0, done: false });
  nextTick(() => clearAttempt(id));
  window.scrollTo(0, 0);
}
function optClass(q, o) {
  const mine = at.a[q.key] === o;
  if (!at.done) return { sel: mine };
  return { ok: o === q.accept[0], bad: mine && o !== q.accept[0] };
}
</script>

<template>
  <h2 class="page-h">{{ test.title }}: {{ test.vi }}</h2>

  <div v-if="at.done" class="card result">
    <div class="big">{{ pct }}%</div>
    <p>Đúng {{ nRight }}/{{ total }} câu{{ nFilled < total ? `, bỏ trống ${total - nFilled} câu` : '' }}. Điểm cao nhất: {{ S.ex[id]?.best ?? pct }}%.</p>
    <div class="actions"><button class="btn" @click="again">Làm lại từ đầu</button></div>
  </div>

  <div ref="top" class="seg test-secs" role="group" aria-label="Các phần của bài test">
    <button v-for="(s, k) in test.sections" :key="k" :aria-pressed="at.sec === k" @click="go(k)">
      {{ s.title }} <small v-if="s.items.length">{{ at.done ? right[k] : filled[k] }}/{{ s.items.length }}</small>
    </button>
  </div>

  <p class="mute">{{ sec.vi }}{{ at.done && sec.items.length ? `. Bạn đúng ${right[at.sec]}/${sec.items.length} câu.` : '' }}</p>

  <details v-if="sec.passage?.length" :key="at.sec" class="card test-pass" open>
    <summary>Đoạn văn</summary>
    <p v-for="(p, n) in sec.passage" :key="n" v-html="html(p)"></p>
  </details>

  <template v-if="sec.type === 'text'">
    <textarea v-model="at.a[sec.title + '|text']" class="input" rows="9" :readonly="at.done" aria-label="Bản dịch của bạn" placeholder="Bản dịch của bạn"></textarea>
    <div v-if="at.done && sec.sample?.length" class="fb ok"><b>Bản dịch gợi ý</b><p v-for="(p, n) in sec.sample" :key="n">{{ p }}</p></div>
  </template>

  <label v-if="at.done && sec.items.length" class="test-only"><input v-model="onlyWrong" type="checkbox"> Chỉ hiện câu sai</label>
  <p v-if="!shown.length && sec.items.length">Phần này bạn làm đúng hết.</p>

  <ol class="test-qs">
    <li v-for="q in shown" :id="`q-${at.sec}-${q.i}`" :key="q.key" class="card" role="group" :aria-labelledby="`t-${at.sec}-${q.i}`">
      <div :id="`t-${at.sec}-${q.i}`" class="q"><span class="mute">{{ starts[at.sec] + q.i }}.</span> <span v-html="q.html"></span></div>
      <div v-if="q.opts" class="opts">
        <button v-for="(o, n) in q.opts" :key="n" class="opt" :class="optClass(q, o)" :aria-pressed="at.a[q.key] === o" :disabled="at.done" @click="at.a[q.key] = o">
          <span class="k">{{ 'ABCD'[n] }}</span><span>{{ o }}</span>
        </button>
      </div>
      <input v-else v-model="at.a[q.key]" class="input" :class="at.done && (isRight(q, at.a[q.key]) ? 'ok' : 'bad')" :disabled="at.done"
        autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Nhập đáp án" :aria-labelledby="`t-${at.sec}-${q.i}`">
      <p v-if="at.done && !isRight(q, at.a[q.key])" class="small">{{ answered(at.a[q.key]) ? 'Chưa đúng.' : 'Bạn bỏ trống câu này.' }} Đáp án: <b>{{ q.accept[0] }}</b></p>
    </li>
  </ol>

  <div v-if="warn" class="fb bad" role="alert">
    <b>Còn {{ total - nFilled }} câu chưa làm</b>Câu bỏ trống tính là sai.
    <div class="actions"><button class="btn" @click="toFirstEmpty">Đến câu chưa làm</button><button class="btn ghost" @click="submit">Vẫn nộp bài</button></div>
  </div>
  <div v-else class="actions">
    <button v-if="at.sec < test.sections.length - 1" class="btn" @click="go(at.sec + 1)">Phần tiếp theo</button>
    <button v-if="!at.done" class="btn" :class="{ ghost: at.sec < test.sections.length - 1 }" @click="submit">Nộp bài ({{ nFilled }}/{{ total }})</button>
  </div>
</template>
