<script setup>
import { unitById } from '../../shared/store.js';
import BackButton from '../../shared/components/BackButton.vue';
import VocabTab from './components/VocabTab.vue';
import ReadingTab from './components/ReadingTab.vue';
import ExerciseListTab from './components/ExerciseListTab.vue';

const props = defineProps({ uid: String, sub: { type: String, default: 'vocab' } });
const u = unitById(props.uid);
const subs = [['vocab', 'Từ vựng'], ['read', 'Bài đọc'], ['ex', 'Bài tập']];
</script>

<template>
  <BackButton label="Chủ đề" to="/hoc" />
  <template v-if="u">
    <span class="tag" :style="{ background: u.color, color: '#fff' }">{{ u.src }}</span>
    <h2 style="font-size:clamp(26px,5vw,36px);margin:10px 0 2px">{{ u.vi }}</h2>
    <p class="mute" style="margin:0">{{ u.title }}</p>
    <div class="seg">
      <RouterLink v-for="s in subs" :key="s[0]" :to="`/hoc/${uid}/${s[0]}`" replace custom v-slot="{ navigate }">
        <button :aria-pressed="(sub || 'vocab') === s[0]" @click="navigate">{{ s[1] }}</button>
      </RouterLink>
    </div>
    <VocabTab v-if="(sub || 'vocab') === 'vocab'" :unit="u" />
    <ReadingTab v-else-if="sub === 'read'" :unit="u" />
    <ExerciseListTab v-else :unit="u" />
  </template>
  <p v-else class="mute">Không tìm thấy chủ đề.</p>
</template>
