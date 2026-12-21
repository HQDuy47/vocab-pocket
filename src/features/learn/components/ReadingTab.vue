<script setup>
import { speak } from '../../../shared/utils.js';
import SpeakIcon from '../../../shared/components/SpeakIcon.vue';
defineProps({ unit: Object });
</script>

<template>
  <article class="card reading">
    <span class="tag">{{ unit.reading.src }}</span>
    <h2 style="margin:10px 0 14px">{{ unit.reading.title }}</h2>
    <p v-for="(p, i) in unit.reading.text" :key="i">{{ p }}</p>
    <div class="actions"><button class="btn ghost" @click="speak(unit.reading.text.join(' '))"><SpeakIcon width="18" height="18" /> Nghe cả bài</button></div>
  </article>
  <p class="mute small">Bài tập đi kèm bài đọc nằm ở mục Bài tập (dòng bắt đầu bằng "Reading"). Câu hỏi tự luận nằm ở tab Viết.</p>
</template>
