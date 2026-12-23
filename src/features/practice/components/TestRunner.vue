<script setup>
import { computed, nextTick, reactive, ref, watch } from 'vue';
import { useProgressStore } from '../../../shared/store.js';
import { fx } from '../../../shared/fx.js';
import { answered, blankAttempt, drawKeys, html, isRight, loadAttempt, questionsOf, saveAttempt } from '../lib/test.js';

const props = defineProps({ test: Object });
const S = useProgressStore();
const { test } = props, id = test.id;
const at = reactive(loadAttempt(id));
watch(at, v => saveAttempt(id, v));

// chỉ các câu được rút cho lượt này, đánh số liên tục qua các phần
const secs = computed(() => {
  let n = 0;
  return test.sections.map(s => ({ ...s, qs: questionsOf(s).filter(q => at.pick.includes(q.key)).map(q => ({ ...q, n: ++n })) }));
});
const qs = computed(() => secs.value.flatMap(s => s.qs));
// lượt mới, hoặc admin đã đổi hết các câu của lượt cũ
if (!qs.value.length) Object.assign(at, { ...blankAttempt(), pick: drawKeys(test) });

const total = computed(() => qs.value.length);
const nFilled = computed(() => qs.value.filter(q => answered(at.a[q.key])).length);
const nRight = computed(() => qs.value.filter(q => isRight(q, at.a[q.key])).length);
const pct = computed(() => Math.round(nRight.value / (total.value || 1) * 100));

const warn = ref(false), onlyWrong = ref(false);
const shown = computed(() => secs.value
  .map(s => ({ ...s, qs: s.qs.filter(q => !at.done || !onlyWrong.value || !isRight(q, at.a[q.key])) }))
  .filter(s => s.qs.length || s.type === 'text'));

function submit() {
  if (nFilled.value < total.value && !warn.value) { warn.value = true; return; }
  at.done = true; warn.value = false;
  S.saveExResult(id, pct.value);
  fx.finish(pct.value);
  window.scrollTo(0, 0);
}
function toFirstEmpty() {
  warn.value = false;
  document.getElementById('q-' + qs.value.find(q => !answered(at.a[q.key])).n)?.scrollIntoView({ block: 'center' });
}
function again() {
  Object.assign(at, { ...blankAttempt(), pick: drawKeys(test) });
  onlyWrong.value = false;
  nextTick(() => window.scrollTo(0, 0));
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
    <div class="actions"><button class="btn" @click="again">Làm lượt mới</button></div>
  </div>
  <label v-if="at.done && nRight < total" class="test-only"><input v-model="onlyWrong" type="checkbox"> Chỉ hiện câu sai</label>

  <section v-for="s in shown" :key="s.title">
    <div class="sec-h"><h2>{{ s.title }}</h2></div>
    <p class="mute">{{ s.vi }}</p>

    <details v-if="s.passage?.length" class="card test-pass" open>
      <summary>Đoạn văn</summary>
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

  <div v-if="warn" class="fb bad" role="alert">
    <b>Còn {{ total - nFilled }} câu chưa làm</b>Câu bỏ trống tính là sai.
    <div class="actions"><button class="btn" @click="toFirstEmpty">Đến câu chưa làm</button><button class="btn ghost" @click="submit">Vẫn nộp bài</button></div>
  </div>
  <div v-else-if="!at.done" class="actions"><button class="btn" @click="submit">Nộp bài ({{ nFilled }}/{{ total }})</button></div>
</template>
