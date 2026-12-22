<script setup>
import { ref, computed } from 'vue';
import { shuffle, speak } from '../../shared/utils.js';
import { useContentStore } from '../../shared/content.js';
import { useProgressStore } from '../../shared/store.js';
import { fx } from '../../shared/fx.js';
import { DIAGRAMS } from './anatomy.js';
import BackButton from '../../shared/components/BackButton.vue';
import ProgressBar from '../../shared/components/ProgressBar.vue';
import CountUp from '../../shared/components/CountUp.vue';

const { vocabMap } = useContentStore();
const { grade } = useProgressStore();
const props = defineProps({ uid: String });
const forUnit = DIAGRAMS.filter(d => d.units.includes(props.uid));
const avail = forUnit.length ? forUnit : DIAGRAMS;

const dg = ref(avail[0]);
const queue = ref([]), qi = ref(0), found = ref(new Set()), missed = ref(new Set());
const shake = ref(null), last = ref(null), sel = ref(null), pct = ref(null);
const target = computed(() => queue.value[qi.value]);
const lit = computed(() => new Set([...found.value, sel.value]));
const info = t => vocabMap[t] || { t, m: '', v: '' };

function start(d = dg.value) {
  dg.value = d;
  queue.value = shuffle(d.pins.map(p => p.t)).slice(0, d.rounds);
  qi.value = 0; found.value = new Set(); missed.value = new Set();
  shake.value = last.value = sel.value = pct.value = null;
}
start();

function tap(p) {
  if (pct.value != null || found.value.has(p.t)) { sel.value = p.t; speak(p.t); return; } // explore
  if (p.t !== target.value) {
    missed.value.add(target.value); fx.bad();
    shake.value = p.t; setTimeout(() => { if (shake.value === p.t) shake.value = null; }, 350);
    return;
  }
  found.value = new Set(found.value).add(p.t);
  if (vocabMap[p.t]) grade(p.t, !missed.value.has(p.t));
  speak(p.t); last.value = p.t;
  if (++qi.value < queue.value.length) return fx.ok();
  pct.value = Math.round((queue.value.length - missed.value.size) / queue.value.length * 100);
  fx.finish(pct.value);
}

const W = 260, R = 12;
const pinX = p => p.side === 'L' ? R + 3 : W - R - 3;
const pinNo = computed(() => Object.fromEntries(dg.value.pins.map((p, k) => [p.t, k + 1])));
</script>

<template>
  <BackButton label="Luyện tập" fallback="/luyen-tap" />
  <div v-if="avail.length > 1" class="seg">
    <button v-for="d in avail" :key="d.id" :aria-pressed="dg.id === d.id" @click="start(d)">{{ d.name }}</button>
  </div>

  <div class="ana">
    <svg :viewBox="dg.view" role="img" :aria-label="dg.name">
      <template v-for="(L, li) in dg.layers" :key="li">
        <g v-for="side in (L.m ? [0, 1] : [0])" :key="side" :transform="side ? 'translate(260 0) scale(-1 1)' : null">
          <g v-for="(pt, pi) in L.parts" :key="pi" :class="{ lit: pt.t && lit.has(pt.t) }" :style="pt.f ? { '--f': pt.f } : null">
            <template v-if="pt.w">
              <path class="bo" :d="pt.d" :stroke-width="pt.w + 2.4" />
              <path class="bi" :d="pt.d" :stroke-width="pt.w" />
            </template>
            <path v-else :class="pt.k || 'b'" :d="pt.d" />
          </g>
        </g>
      </template>
      <g v-for="p in dg.pins" :key="p.t" :data-t="p.t" class="pin" role="button" tabindex="0" :aria-label="'Vị trí ' + pinNo[p.t]"
        :class="{ done: found.has(p.t), bad: shake === p.t, sel: sel === p.t }" @click="tap(p)" @keydown.enter.prevent="tap(p)">
        <line :x1="pinX(p)" :y1="p.y" :x2="p.at[0]" :y2="p.at[1]" />
        <circle class="dot" :cx="p.at[0]" :cy="p.at[1]" r="1.8" />
        <circle class="hit" :cx="pinX(p)" :cy="p.y" r="21" />
        <circle class="c" :cx="pinX(p)" :cy="p.y" :r="R" />
        <text :x="pinX(p)" :y="p.y">{{ pinNo[p.t] }}</text>
      </g>
    </svg>

    <div class="ana-side">
      <template v-if="pct == null">
        <ProgressBar :value="qi" :total="queue.length" />
        <div class="card ask">
          <span class="mute small">Chạm vào số chỉ</span>
          <b :key="target" class="term">{{ target }}</b>
        </div>
        <p v-if="last" :key="last" class="fb ok"><b>{{ last }}</b>{{ info(last).v }} · <span class="mute">{{ info(last).m }}</span></p>
      </template>
      <template v-else>
        <div class="card result">
          <div class="big"><CountUp :to="pct" suffix="%" /></div>
          <p>Chỉ đúng ngay lần đầu {{ queue.length - missed.size }}/{{ queue.length }} vị trí</p>
          <div class="actions"><button class="btn" @click="start()">Chơi lại</button></div>
        </div>
        <p class="mute small" style="margin-top:var(--space-md)">Chạm vào từng số trên hình để ôn lại.</p>
        <p v-if="sel" :key="sel" class="fb ok"><b>{{ pinNo[sel] }}. {{ sel }}</b>{{ info(sel).v }} · <span class="mute">{{ info(sel).m }}</span></p>
        <ol class="legend">
          <li v-for="p in dg.pins" :key="p.t" :class="{ miss: missed.has(p.t) }"><button type="button" @click="sel = p.t; speak(p.t)"><b>{{ p.t }}</b> {{ info(p.t).v }}</button></li>
        </ol>
      </template>
    </div>
  </div>
</template>
