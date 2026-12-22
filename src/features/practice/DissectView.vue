<script setup>
import { ref, computed, watch } from 'vue';
import { PART_MEANINGS } from '../../data/parts.js';
import { shuffle, speak } from '../../shared/utils.js';
import { useContentStore } from '../../shared/content.js';
import { useProgressStore } from '../../shared/store.js';
import { fx } from '../../shared/fx.js';
import { segments, cuts } from './lib/dissect.js';
import BackButton from '../../shared/components/BackButton.vue';
import ProgressBar from '../../shared/components/ProgressBar.vue';
import SpeakIcon from '../../shared/components/SpeakIcon.vue';
import CountUp from '../../shared/components/CountUp.vue';

const { units, allVocab, vocabMap } = useContentStore();
const { grade, markDay } = useProgressStore();
const props = defineProps({ uid: String });
const pool = units.filter(u => !props.uid || u.id === props.uid).flatMap(u => u.build);
const MEAN = { ...PART_MEANINGS };
for (const v of allVocab) for (const f of v.t.split(/,\s*/)) MEAN[f.trim()] ??= v.v;
const KIND = { pre: 'tiền tố', root: 'gốc từ', suf: 'hậu tố' };

const rounds = ref([]), i = ref(0), clean = ref(0);
const made = ref(new Map()), wrong = ref(false), flash = ref(null);
const round = computed(() => rounds.value[i.value]);
const term = computed(() => round.value?.[0] ?? '');
const segs = computed(() => round.value ? segments(round.value[0], round.value[1]) : []);
const bounds = computed(() => cuts(segs.value));
const letters = computed(() => [...term.value]);
const segOf = computed(() => segs.value.flatMap((s, k) => [...s.text].map(() => k)));
const done = computed(() => made.value.size === bounds.value.length);
const left = computed(() => bounds.value.length - made.value.size);

function start() { rounds.value = shuffle(pool).slice(0, 8); i.value = 0; clean.value = 0; reset(); }
function reset() { made.value = new Map(); wrong.value = false; flash.value = null; }
watch(i, () => {
  reset();
  if (i.value === rounds.value.length) fx.finish(clean.value / rounds.value.length * 100);
});
start();

const boundOf = g => bounds.value.findIndex(b => b.includes(g));
const isCut = g => [...made.value.values()].includes(g);
const gapOff = g => done.value || (!isCut(g) && made.value.has(boundOf(g)));
function cut(g) {
  if (gapOff(g) || isCut(g)) return;
  const b = boundOf(g);
  if (b < 0) {
    wrong.value = true; fx.bad();
    flash.value = g; setTimeout(() => { if (flash.value === g) flash.value = null; }, 450);
    return;
  }
  made.value = new Map(made.value).set(b, g);
  if (!done.value) return fx.ok();
  fx.ok(); speak(term.value);
  if (!wrong.value) clean.value++;
  if (vocabMap[term.value]) grade(term.value, !wrong.value); else markDay();
}
// letters after each cut sit at the segment colour once the whole term is open
const chClass = k => done.value ? segs.value[segOf.value[k]].kind : null;
</script>

<template>
  <BackButton label="Luyện tập" fallback="/luyen-tap" />
  <div v-if="i >= rounds.length" class="card result">
    <div class="big"><CountUp :to="clean" />/{{ rounds.length }}</div>
    <p>ca mổ gọn gàng, không cắt nhầm nhát nào</p>
    <div class="actions"><button class="btn" @click="start">Mổ ca mới</button></div>
  </div>
  <template v-else>
    <ProgressBar :value="i" :total="rounds.length" />
    <span class="tag">Phẫu thuật từ</span>
    <p class="mute small" style="margin-top:var(--space-2xs)">Chạm vào khe giữa các chữ để tách thuật ngữ thành tiền tố, gốc từ, hậu tố.</p>

    <div class="card op">
      <p class="clue"><span class="mute small">Nghĩa:</span> {{ round[3] }}</p>
      <div :key="i" class="word" :class="{ open: done }">
        <template v-for="(ch, k) in letters" :key="k">
          <button v-if="k > 0" type="button" class="cut" :class="{ on: isCut(k), bad: flash === k }" :disabled="gapOff(k)"
            :aria-label="`Cắt giữa ${letters[k - 1]} và ${ch}`" @click="cut(k)"></button>
          <span class="ch" :class="chClass(k)">{{ ch }}</span>
        </template>
      </div>
      <p class="mute small left">{{ done ? (wrong ? 'Xong, nhưng có nhát cắt nhầm.' : 'Ca mổ hoàn hảo!') : `Còn ${left} vết cắt` }}</p>
    </div>

    <template v-if="done">
      <div class="dx">
        <div v-for="(s, k) in segs" :key="k" class="pt" :class="s.kind">
          <b>{{ s.text }}</b>
          <span class="small">{{ KIND[s.kind] }} · {{ s.part }}</span>
          <span>{{ MEAN[s.part] || '' }}</span>
        </div>
      </div>
      <p class="fb ok"><b>{{ term }}</b>{{ round[3] }} · <span class="mute">{{ round[2] }}</span></p>
    </template>

    <div class="actions">
      <button class="btn ghost" @click="speak(term)"><SpeakIcon style="width:18px;height:18px" /> Nghe</button>
      <button class="btn" :disabled="!done" @click="i++">{{ i + 1 < rounds.length ? 'Ca tiếp theo' : 'Xem kết quả' }}</button>
    </div>
  </template>
</template>
