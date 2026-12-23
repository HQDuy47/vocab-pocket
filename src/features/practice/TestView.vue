<script setup>
import { ref } from 'vue';
import BackButton from '../../shared/components/BackButton.vue';
import Skeleton from '../../shared/components/Skeleton.vue';
import TestRunner from './components/TestRunner.vue';
import { loadTest } from './lib/test.js';

const props = defineProps({ id: String, part: String });
const test = ref(null), state = ref('loading'); // loading | ready | missing | error
async function load() {
  state.value = 'loading';
  try { test.value = await loadTest(props.id); state.value = test.value ? 'ready' : 'missing'; }
  catch (e) { console.error(e); state.value = 'error'; }
}
load();
</script>

<template>
  <BackButton label="Bài test" to="/luyen-tap/bai-test" />
  <Skeleton v-if="state === 'loading'" cards />
  <p v-else-if="state === 'missing'" class="mute">Không tìm thấy bài test này.</p>
  <template v-else-if="state === 'error'">
    <p>Không tải được bài test. Kiểm tra mạng rồi thử lại.</p>
    <div class="actions"><button class="btn" @click="load">Thử lại</button></div>
  </template>
  <TestRunner v-else :test="test" :part="part" />
</template>
