<script setup>
import { ref, computed, watch } from 'vue';
import { shuffle, speak } from '../../shared/utils.js';
import { useContentStore } from '../../shared/content.js';
import { useProgressStore } from '../../shared/store.js';
import { fx } from '../../shared/fx.js';
import CountUp from '../../shared/components/CountUp.vue';
import BackButton from '../../shared/components/BackButton.vue';
import ProgressBar from '../../shared/components/ProgressBar.vue';
import SpeakIcon from '../../shared/components/SpeakIcon.vue';

const { units, vocabMap } = useContentStore();
const { grade, markDay } = useProgressStore();
const props = defineProps({ uid: String });
const pool = units.filter(u => !props.uid || u.id === props.uid).flatMap(u => u.build);
const allParts = [...new Set(pool.flatMap(b => b[1]))];

const rounds = ref([]), i = ref(0), right = ref(0);
const chips = ref([]), picked = ref([]), result = ref(null);
const round = computed(() => rounds.value[i.value]);

function start() { rounds.value = shuffle(pool).slice(0, 8); i.value = 0; right.value = 0; deal(); }
function deal() {
  picked.value = []; result.value = null;
  if (!round.value) return;
  const parts = round.value[1];
  const extra = shuffle(allParts.filter(p => !parts.includes(p))).slice(0, Math.max(4, 7 - parts.length));
  chips.value = shuffle([...parts, ...extra]).map((p, k) => ({ p, k }));
}
watch(i, () => { deal(); if (i.value === rounds.value.length) fx.finish(right.value / rounds.value.length * 100); });
start();

function check() {
  if (!picked.value.length) return;
  const [term, parts] = round.value;
  const ok = picked.value.map(c => c.p).join('|') === parts.join('|');
  result.value = ok; if (ok) right.value++;
  ok ? fx.ok() : fx.bad();
  if (vocabMap[term]) grade(term, ok); else markDay();
}
</script>

<template>
  <BackButton label="Luyện tập" fallback="/luyen-tap" />
  <div v-if="i >= rounds.length" class="card result">
    <div class="big"><CountUp :to="right" suffix="" />/{{ rounds.length }}</div>
    <p>thuật ngữ ghép đúng</p>
    <div class="actions"><button class="btn" @click="start">Chơi lại</button></div>
  </div>
  <template v-else>
    <ProgressBar :value="i" :total="rounds.length" />
    <span class="tag">Ghép từ</span>
    <div class="q" style="margin-top:var(--space-sm)"><b>{{ round[2] }}</b><br><span class="mute">{{ round[3] }}</span></div>
    <div class="slot">
      <button v-for="(c, n) in picked" :key="c.k" class="chip" :disabled="result != null" @click="picked.splice(n, 1)">{{ c.p }}</button>
      <span v-if="!picked.length" class="mute small">Chọn các phần theo đúng thứ tự…</span>
    </div>
    <div class="chips">
      <button v-for="c in chips" :key="c.k" class="chip" :class="{ used: picked.includes(c) }" :disabled="result != null" @click="!picked.includes(c) && picked.push(c)">{{ c.p }}</button>
    </div>
    <div v-if="result != null" class="fb" :class="result ? 'ok' : 'bad'">
      <b>{{ result ? 'Chính xác!' : 'Chưa đúng.' }}</b><span style="font-size:var(--text-2xl);font-weight:600">{{ round[0] }}</span> = {{ round[1].join(' + ') }}
      <button class="spk" style="display:inline-grid;vertical-align:middle;width:36px;height:36px" aria-label="Nghe" @click="speak(round[0])"><SpeakIcon /></button>
    </div>
    <div class="actions">
      <button v-if="result == null" class="btn" @click="check">Kiểm tra</button>
      <button class="btn" :class="{ ghost: result == null }" :disabled="result == null" @click="i++">Tiếp</button>
    </div>
  </template>
</template>
