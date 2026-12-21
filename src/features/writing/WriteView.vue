<script setup>
import { ref, computed } from 'vue';
import { unitById, S } from '../../shared/store.js';
import BackButton from '../../shared/components/BackButton.vue';
import ReviewPanel from './components/ReviewPanel.vue';
import { countWords, usedTerm } from './lib/text.js';

const props = defineProps({ uid: String, wid: String });
const w = unitById(props.uid)?.writing.find(x => x.id === props.wid);
const submitted = ref(false);
const text = computed({ get: () => S.drafts[props.wid] || '', set: v => { S.drafts[props.wid] = v; } });
const n = computed(() => countWords(text.value));
const nColor = computed(() => n.value < w.min ? 'var(--color-bad)' : n.value > w.max ? 'var(--color-flag)' : 'var(--color-ok)');
</script>

<template>
  <p v-if="!w" class="mute">Không tìm thấy đề.</p>
  <ReviewPanel v-else-if="submitted" :uid="uid" :w="w" :text="text" @edit="submitted = false" />
  <template v-else>
    <BackButton label="Danh sách đề" to="/viet" />
    <h2 class="page-h">{{ w.title }}</h2>
    <p class="mute small" style="margin-bottom:var(--space-md)">{{ w.kind }}: {{ w.src }}</p>
    <div class="card prompt">{{ w.prompt }}</div>
    <p class="small" style="margin:var(--space-md) 0 var(--space-xs)"><b>Thuật ngữ nên dùng:</b></p>
    <div class="terms">
      <span v-for="t in w.terms" :key="t" class="tag" :class="{ on: usedTerm(text, t) }">{{ usedTerm(text, t) ? '✓ ' : '' }}{{ t }}</span>
    </div>
    <textarea v-model="text" class="wr" placeholder="Viết bài của bạn bằng tiếng Anh…" aria-label="Bài viết"></textarea>
    <div style="display:flex;justify-content:space-between;gap:var(--space-sm);margin-top:var(--space-xs)" class="small">
      <span><b :style="{ color: nColor }">{{ n }} từ</b> <span class="mute">/ yêu cầu từ {{ w.min }} đến {{ w.max }}</span></span>
      <span class="mute">Bản nháp được lưu tự động</span>
    </div>
    <div class="actions"><button class="btn" :disabled="n < 5" @click="submitted = true">Nộp bài và xem bài mẫu</button></div>
  </template>
</template>
