<script setup>
import { ref, computed } from 'vue';
import { norm, speak } from '../../../shared/utils.js';
import SpeakIcon from '../../../shared/components/SpeakIcon.vue';

const props = defineProps({ unit: Object });
const q = ref('');
const list = computed(() => props.unit.vocab.filter(v => !q.value || norm(v.join(' ')).includes(norm(q.value))));
</script>

<template>
  <div v-if="unit.intro" class="card intro" style="margin-bottom:14px">
    <h3>Cấu tạo một thuật ngữ</h3>
    <dl>
      <template v-for="x in unit.intro" :key="x[0]">
        <dt>{{ x[0] }}</dt><dd>{{ x[1] }}<br><span class="mute small">{{ x[2] }}</span></dd>
      </template>
    </dl>
    <p v-if="unit.examples" class="small"><b>Ví dụ:</b>
      <template v-for="(x, i) in unit.examples" :key="x[0]">{{ i ? '; ' : ' ' }}<b>{{ x[0] }}</b> = {{ x[1] }} ({{ x[2] }})</template>
    </p>
  </div>
  <input class="search" v-model="q" type="search" placeholder="Tìm từ hoặc nghĩa…" aria-label="Tìm từ">
  <div>
    <div v-for="v in list" :key="v[0]" class="vrow">
      <button class="spk" :aria-label="'Nghe ' + v[0]" @click="speak(v[0])"><SpeakIcon /></button>
      <span class="t">{{ v[0] }}</span>
      <span class="m"><span>{{ v[1] }}</span> · <span class="mute">{{ v[2] }}</span></span>
    </div>
    <p v-if="!list.length" class="mute">Không tìm thấy.</p>
  </div>
  <div class="actions"><RouterLink class="btn" :to="`/luyen-tap/flashcard?u=${unit.id}`" style="text-decoration:none;display:inline-flex;align-items:center">Học bằng flashcard</RouterLink></div>
</template>
