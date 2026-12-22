<script setup>
import { ref, reactive } from 'vue';
import { shuffle } from '../../../shared/utils.js';
import { useProgressStore } from '../../../shared/store.js';
import { fx } from '../../../shared/fx.js';
import CountUp from '../../../shared/components/CountUp.vue';
import ProgressBar from '../../../shared/components/ProgressBar.vue';

const { flagWrong, flagRight, saveExResult } = useProgressStore();
const props = defineProps({ ex: Object, list: String });
defineEmits(['again']);

const pairs = props.ex.pairs.map((p, k) => ({ l: p[0], r: p[1], k }));
const L = shuffle(pairs), R = shuffle(pairs);
const sel = ref(null), done = reactive(new Set()), missed = reactive(new Set()), shake = ref(null);
const miss = ref(0), pct = ref(null);

const wobble = k => { shake.value = k; setTimeout(() => { if (shake.value === k) shake.value = null; }, 350); };
function pickRight(k) {
  if (sel.value == null) return wobble(k);
  if (k === sel.value) {
    done.add(k); if (done.size < pairs.length) fx.ok(); if (!missed.has(k)) flagRight(pairs[k].l); sel.value = null;
    if (done.size === pairs.length) {
      pct.value = Math.round((pairs.length - missed.size) / pairs.length * 100);
      saveExResult(props.ex.id, pct.value);
      fx.finish(pct.value);
    }
  } else {
    miss.value++; missed.add(sel.value); flagWrong(pairs[sel.value].l + ' ' + pairs[sel.value].r); wobble(k); fx.bad();
  }
}
</script>

<template>
  <template v-if="pct != null">
    <div class="card result">
      <div class="big"><CountUp :to="pct" suffix="%" /></div>
      <p>Nối đúng ngay lần đầu {{ pairs.length - missed.size }}/{{ pairs.length }} cặp</p>
      <p class="mute small">Chọn sai {{ miss }} lần</p>
      <div class="actions">
        <button class="btn" @click="$emit('again')">Làm lại</button>
        <button class="btn ghost" @click="$router.push(list)">Về danh sách bài</button>
      </div>
    </div>
    <template v-if="missed.size">
      <h3 class="wrong-h">Cặp cần xem lại</h3>
      <ol class="wrong"><li v-for="k in missed" :key="k"><b>{{ pairs[k].l }}</b> → {{ pairs[k].r }}</li></ol>
    </template>
  </template>
  <template v-else>
    <ProgressBar :value="done.size" :total="pairs.length"><span class="small mute">{{ done.size }}/{{ pairs.length }}</span></ProgressBar>
    <span class="tag">{{ ex.title }}</span>
    <p class="mute small" style="margin-top:var(--space-2xs)">{{ ex.vi }}. Chạm một ô bên trái rồi chọn ô tương ứng bên phải.</p>
    <div class="pairs" style="margin-top:var(--space-md)">
      <div class="col">
        <button v-for="p in L" :key="p.k" class="pc" :class="{ done: done.has(p.k), sel: sel === p.k }" :disabled="done.has(p.k)" @click="sel = p.k">{{ p.l }}</button>
      </div>
      <div class="col">
        <button v-for="p in R" :key="p.k" class="pc" :class="{ done: done.has(p.k), shake: shake === p.k }" :disabled="done.has(p.k)" @click="pickRight(p.k)">{{ p.r }}</button>
      </div>
    </div>
  </template>
</template>
