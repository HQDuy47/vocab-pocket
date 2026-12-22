<script setup>
import { ref } from 'vue';
import { useContentStore } from '../../shared/content.js';
import BackButton from '../../shared/components/BackButton.vue';
import MatchExercise from './components/MatchExercise.vue';
import QuizExercise from './components/QuizExercise.vue';

const { unitById } = useContentStore();
const props = defineProps({ uid: String, eid: String });
const u = unitById(props.uid);
const e = u?.ex.find(x => x.id === props.eid);
const next = e && u.ex[u.ex.indexOf(e) + 1];
const run = ref(0); // tăng để làm lại từ đầu
</script>

<template>
  <BackButton :label="u ? u.vi : 'Chủ đề'" :to="u ? `/hoc/${uid}/ex` : '/hoc'" />
  <template v-if="e">
    <MatchExercise v-if="e.type === 'match'" :key="'m' + run" :ex="e" :list="`/hoc/${uid}/ex`" @again="run++" />
    <QuizExercise v-else :key="'q' + run" :ex="e" :next="next ? `/hoc/${uid}/bai/${next.id}` : `/hoc/${uid}/ex`" @again="run++" />
  </template>
  <p v-else class="mute">Không tìm thấy bài tập.</p>
</template>
