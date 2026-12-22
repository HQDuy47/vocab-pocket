<script setup>
import { ref, reactive, onUnmounted } from 'vue';
import { shuffle, speak } from '../../shared/utils.js';
import { useContentStore } from '../../shared/content.js';
import { useProgressStore } from '../../shared/store.js';
import { fx } from '../../shared/fx.js';
import CountUp from '../../shared/components/CountUp.vue';
import BackButton from '../../shared/components/BackButton.vue';
import ProgressBar from '../../shared/components/ProgressBar.vue';

const { vocabOf } = useContentStore();
const S = useProgressStore();
const { grade, markDay } = S;
const props = defineProps({ uid: String });
const key = props.uid ?? 'all';

const items = ref([]), R = ref([]), sel = ref(null), done = reactive(new Set()), shake = ref(null);
const errs = ref(0), now = ref(Date.now()), result = ref(null);
let t0 = 0, tm = null;
const secs = () => Math.round((now.value - t0) / 1000) + errs.value * 3;

function start() {
  items.value = shuffle(vocabOf(props.uid).filter(v => !/^-|\/|,/.test(v.t))).slice(0, 6);
  R.value = shuffle(items.value); sel.value = null; done.clear(); errs.value = 0; result.value = null;
  t0 = now.value = Date.now();
  clearInterval(tm); tm = setInterval(() => { now.value = Date.now(); }, 500);
}
start();
onUnmounted(() => clearInterval(tm));

function pickLeft(t) { sel.value = t; speak(t); }
function pickRight(v) {
  if (!sel.value) return;
  if (v.t === sel.value) {
    done.add(sel.value); sel.value = null;
    if (done.size < items.value.length) fx.ok();
    if (done.size === items.value.length) finish();
  } else {
    errs.value++; grade(sel.value, false); fx.bad();
    shake.value = v.t; setTimeout(() => { if (shake.value === v.t) shake.value = null; }, 350);
  }
}
function finish() {
  clearInterval(tm); now.value = Date.now();
  const s = secs(), rec = !S.best[key] || s < S.best[key];
  if (rec) S.best[key] = s;
  markDay();
  result.value = { s, rec };
  fx.finish(rec || !errs.value ? 100 : 60);
}
</script>

<template>
  <BackButton label="Luyện tập" fallback="/luyen-tap" />
  <div v-if="result" class="card result">
    <div class="big"><CountUp :to="result.s" suffix="s" /></div>
    <p>{{ result.rec ? 'Kỷ lục mới!' : 'Kỷ lục: ' + S.best[key] + ' giây' }}</p>
    <p class="mute small">Sai {{ errs }} lần</p>
    <div class="actions"><button class="btn" @click="start">Chơi lại</button></div>
  </div>
  <template v-else>
    <ProgressBar :value="done.size" :total="items.length">
      <span class="tag">Nối nhanh</span>
      <template #end><span class="timer">{{ secs() }}s</span></template>
    </ProgressBar>
    <p class="mute small" style="margin-bottom:var(--space-sm)">Chọn thuật ngữ, rồi chọn nghĩa tiếng Việt. Mỗi lần sai cộng 3 giây.</p>
    <div class="pairs">
      <div class="col">
        <button v-for="v in items" :key="v.t" class="pc" :class="{ done: done.has(v.t), sel: sel === v.t }" :disabled="done.has(v.t)" @click="pickLeft(v.t)"><b>{{ v.t }}</b></button>
      </div>
      <div class="col">
        <button v-for="v in R" :key="v.t" class="pc" :class="{ done: done.has(v.t), shake: shake === v.t }" :disabled="done.has(v.t)" @click="pickRight(v)">{{ v.v }}</button>
      </div>
    </div>
  </template>
</template>
