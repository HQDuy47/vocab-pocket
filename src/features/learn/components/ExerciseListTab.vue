<script setup>
import { S } from '../../../shared/store.js';
defineProps({ unit: Object });
const color = r => r ? (r.best >= 80 ? 'var(--ok)' : 'var(--bad)') : 'var(--mute)';
</script>

<template>
  <div class="card" style="padding:4px 0">
    <template v-for="(e, i) in unit.ex" :key="e.id">
      <div v-if="i" style="border-top:1px solid var(--line);margin:0 14px"></div>
      <button class="exrow" @click="$router.push(`/hoc/${unit.id}/bai/${e.id}`)">
        <span class="ti"><b>{{ e.title }}</b><br><span class="mute small">{{ e.vi }}</span></span>
        <span class="score" :style="{ color: color(S.ex[e.id]) }">{{ S.ex[e.id] ? S.ex[e.id].best + '%' : '–' }}</span>
      </button>
    </template>
  </div>
</template>
