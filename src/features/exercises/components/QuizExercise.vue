<script setup>
import { ref, computed, watch, nextTick } from 'vue';
import { esc, shuffle, norm } from '../../../shared/utils.js';
import { useProgressStore } from '../../../shared/store.js';
import ProgressBar from '../../../shared/components/ProgressBar.vue';
import { fx } from '../../../shared/fx.js';
import CountUp from '../../../shared/components/CountUp.vue';
import { toQuestion } from '../lib/questions.js';

const { flagWrong, flagRight, saveExResult } = useProgressStore();
const props = defineProps({ ex: Object, next: String });
defineEmits(['again']);

const items = props.ex.items;
const i = ref(0), right = ref(0), wrongs = ref([]), finished = ref(false);
const answered = ref(false), fb = ref(null), picked = ref(null), showHint = ref(false);
const input = ref(''), inputState = ref('');
const order = ref({ pool: [], chosen: [] });
const inp = ref(null), nx = ref(null);

const q = computed(() => toQuestion(props.ex.type, items[i.value]));
const pct = computed(() => Math.round(right.value / items.length * 100));

function reset() {
  answered.value = false; fb.value = null; picked.value = null; showHint.value = false; input.value = ''; inputState.value = '';
  if (q.value.kind === 'order') order.value = { pool: shuffle(q.value.words.map((w, k) => ({ w, k }))), chosen: [] };
  nextTick(() => inp.value?.focus());
}
watch(i, reset, { immediate: true });

function done(ok, explain, wrongText) {
  answered.value = true;
  if (ok) { right.value++; fx.ok(); } else { wrongs.value.push(wrongText); fx.bad(); }
  fb.value = { ok, html: explain };
  nextTick(() => nx.value?.focus());
}
function choose(k) {
  if (answered.value) return;
  const Q = q.value, ok = k === Q.a;
  picked.value = k;
  if (!ok) flagWrong(Q.wrongFlag); else if (Q.rightFlag) flagRight(Q.rightFlag);
  done(ok, ' ' + Q.explain, `${Q.html.replace(/<sup>.*?<\/sup>/g, '')}<br><span class="mute small">Đáp án: ${esc(Q.opts[Q.a])}</span>`);
}
function checkInput() {
  const Q = q.value, v = input.value;
  if (!v.trim() || answered.value) return;
  const ok = Q.check(v);
  inputState.value = ok ? 'ok' : 'bad';
  if (!ok) flagWrong(Q.wrongFlag); else flagRight(Q.rightFlag);
  done(ok, ` Đáp án: <b>${esc(Q.acc.join(' / '))}</b>. ${esc(Q.ex)}`, `${Q.wrongHtml}<br><span class="mute small">Bạn trả lời: ${esc(v)} · Đáp án: ${esc(Q.acc[0])}</span>`);
}
function checkOrder() {
  const Q = q.value, said = order.value.chosen.map(p => p.w).join(' ');
  if (order.value.chosen.length < Q.words.length || answered.value) return;
  done(norm(said) === norm(Q.answer), ` Câu đúng: <b>${esc(Q.answer)}</b>`, `${esc(Q.answer)}<br><span class="mute small">Bạn xếp: ${esc(said)}</span>`);
}
const check = () => q.value.kind === 'order' ? checkOrder() : checkInput();
const onEnter = () => answered.value ? goNext() : checkInput();
function goNext() {
  if (i.value + 1 < items.length) return i.value++;
  saveExResult(props.ex.id, pct.value);
  finished.value = true;
  fx.finish(pct.value);
}
const optClass = k => answered.value ? { ok: k === q.value.a, bad: k === picked.value && k !== q.value.a } : {};
</script>

<template>
  <template v-if="finished">
    <div class="card result">
      <div class="big"><CountUp :to="pct" suffix="%" /></div>
      <p>Đúng {{ right }}/{{ items.length }} câu</p>
      <p class="mute small">{{ ex.title }}</p>
      <div class="actions">
        <button class="btn" @click="$emit('again')">Làm lại</button>
        <button class="btn ghost" @click="$router.push(next)">Bài tiếp theo</button>
      </div>
    </div>
    <template v-if="wrongs.length">
      <h3 class="wrong-h">Câu sai cần xem lại</h3>
      <ol class="wrong"><li v-for="(w, k) in wrongs" :key="k" v-html="w"></li></ol>
    </template>
  </template>

  <template v-else>
    <ProgressBar :value="i" :total="items.length" />
    <span class="tag">{{ ex.title }}</span>
    <p class="mute small" style="margin-top:var(--space-2xs)">{{ ex.vi }}</p>
    <div class="qbox" style="margin-top:var(--space-sm)">
      <template v-if="q.kind === 'choice'">
        <div class="q" :class="{ err: q.err }"><span v-html="q.html"></span> <span v-if="q.chk" class="tag chk">cần kiểm tra</span></div>
        <div class="opts">
          <button v-for="(o, k) in q.opts" :key="k" class="opt" :class="optClass(k)" :disabled="answered" @click="choose(k)">
            <span class="k">{{ q.keys[k] }}</span><span>{{ o }}</span>
          </button>
        </div>
      </template>
      <template v-else-if="q.kind === 'input'">
        <div class="q"><span v-html="q.html"></span> <span v-if="q.chk" class="tag chk">cần kiểm tra</span></div>
        <input ref="inp" v-model="input" class="input" :class="inputState" :disabled="answered" autocomplete="off" autocapitalize="off" spellcheck="false"
          :placeholder="q.placeholder" aria-label="Đáp án" @keydown.enter.prevent="onEnter">
        <p v-if="showHint" class="small mute">Gợi ý: {{ q.hint }}</p>
      </template>
      <template v-else>
        <div class="q">Sắp xếp các từ thành câu đúng:</div>
        <div class="slot" aria-label="Câu của bạn">
          <button v-for="(p, n) in order.chosen" :key="p.k" class="chip" :disabled="answered" @click="order.chosen.splice(n, 1)">{{ p.w }}</button>
          <span v-if="!order.chosen.length" class="mute small">Chạm vào từ bên dưới…</span>
        </div>
        <div class="chips">
          <button v-for="p in order.pool" :key="p.k" class="chip" :class="{ used: order.chosen.includes(p) }" :disabled="answered"
            @click="!order.chosen.includes(p) && order.chosen.push(p)">{{ p.w }}</button>
        </div>
      </template>
      <div v-if="fb" class="fb" :class="fb.ok ? 'ok' : 'bad'"><b>{{ fb.ok ? 'Chính xác!' : 'Chưa đúng.' }}</b><span v-html="fb.html"></span></div>
    </div>
    <div class="actions">
      <template v-if="q.kind !== 'choice' && !answered">
        <button class="btn" @click="check">Kiểm tra</button>
        <button v-if="q.kind === 'input'" class="btn ghost" @click="showHint = true">Gợi ý</button>
      </template>
      <button ref="nx" class="btn" :class="{ ghost: q.kind !== 'choice' && !answered }" :disabled="!answered" @click="goNext">
        {{ answered ? (i + 1 < items.length ? 'Câu tiếp' : 'Xem kết quả') : 'Câu tiếp' }}
      </button>
    </div>
  </template>
</template>
