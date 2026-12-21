<script setup>
import { speak } from '../../../shared/utils.js';
import SpeakIcon from '../../../shared/components/SpeakIcon.vue';
const props = defineProps({ unit: Object });
const r = props.unit.reading;
</script>

<template>
  <article class="card reading">
    <h2 class="unit-h">{{ r.title }}</h2>
    <p class="src small mute">{{ r.src }}</p>
    <p v-for="(p, i) in r.text" :key="i">{{ p }}</p>
    <div class="actions"><button class="btn ghost" @click="speak(unit.reading.text.join(' '))"><SpeakIcon width="18" height="18" style="width:18px;height:18px" /> Nghe cả bài</button></div>
  </article>
  <p class="mute small">Bài tập đi kèm bài đọc nằm ở mục Bài tập (dòng bắt đầu bằng “Reading”). Câu hỏi tự luận nằm ở tab Viết.</p>
</template>
