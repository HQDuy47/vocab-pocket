// Nội dung bài học lấy từ API. App.vue chỉ hiện trang khi status là 'ready', nên các view đọc units như dữ liệu có sẵn.
import { computed, ref, shallowRef } from 'vue';
import { defineStore } from 'pinia';
import { api } from './api.js';

export const useContentStore = defineStore('content', () => {
  const units = shallowRef([]), status = ref('loading');
  const allVocab = computed(() => units.value.flatMap(u => u.vocab.map(v => ({ t: v[0], m: v[1], v: v[2], u: u.id }))));
  const vocabMap = computed(() => Object.fromEntries(allVocab.value.map(x => [x.t, x])));
  const unitById = id => units.value.find(u => u.id === id);
  const vocabOf = uid => allVocab.value.filter(v => !uid || v.u === uid);

  async function load() {
    status.value = 'loading';
    try {
      const { data } = await api.get('/units.json');
      if (!Array.isArray(data)) throw new Error('units: expected an array'); // sai URL thường trả về trang HTML với mã 200
      units.value = data;
      status.value = 'ready';
    } catch (e) {
      console.error(e);
      status.value = 'error';
    }
  }
  return { units, status, allVocab, vocabMap, unitById, vocabOf, load };
});
