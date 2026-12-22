<script setup>
import { useProgressStore } from '../../../shared/store.js';
const S = useProgressStore();
defineProps({ unit: Object });
const color = r => r ? (r.best >= 80 ? 'var(--color-ok)' : 'var(--color-bad)') : 'var(--color-muted)';
</script>

<template>
  <div class="card" style="padding:var(--space-2xs)">
    <template v-for="(e, i) in unit.ex" :key="e.id">
      <div v-if="i" class="sep"></div>
      <button class="exrow" @click="$router.push(`/hoc/${unit.id}/bai/${e.id}`)">
        <span class="ti"><b>{{ e.title }}</b><br><span class="mute small">{{ e.vi }}</span></span>
        <span class="score" :style="{ color: color(S.ex[e.id]) }">{{ S.ex[e.id] ? S.ex[e.id].best + '%' : '–' }}</span>
      </button>
    </template>
  </div>
</template>
