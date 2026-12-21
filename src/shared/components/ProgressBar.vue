<script setup>
import { soundOn } from '../fx.js';
defineProps({ value: Number, total: Number });
</script>

<template>
  <div class="prog">
    <slot><span class="small mute">{{ value + 1 }}/{{ total }}</span></slot>
    <div class="bar"><i :style="{ width: value / total * 100 + '%' }"></i></div>
    <slot name="end" />
    <button class="mute-btn" type="button" :aria-pressed="!soundOn" :aria-label="soundOn ? 'Tắt âm thanh' : 'Bật âm thanh'" @click="soundOn = !soundOn">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" stroke-width="1.5"/>
        <path v-if="soundOn" d="M16.5 8.5a5 5 0 0 1 0 7M19.5 5.5a9 9 0 0 1 0 13"/>
        <path v-else d="M17 9l5 6M22 9l-5 6"/>
      </svg>
    </button>
  </div>
</template>
