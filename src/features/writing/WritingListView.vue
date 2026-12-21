<script setup>
import { UNITS } from '../../data/units.js';
import { S } from '../../shared/store.js';
const history = id => S.writing.filter(x => x.id === id);
</script>

<template>
  <h2 style="font-size:clamp(26px,5vw,36px)">Luyện viết</h2>
  <p class="mute" style="margin-top:4px">Viết bài, app đếm số chữ và đánh dấu thuật ngữ bạn đã dùng. Sau khi nộp, so bài với bài mẫu và tự chấm theo 4 tiêu chí.</p>
  <template v-for="u in UNITS" :key="u.id">
    <div class="sec-h"><h2 style="font-size:19px">{{ u.vi }}</h2></div>
    <div class="grid">
      <button v-for="w in u.writing" :key="w.id" class="card" style="text-align:left;display:grid;gap:6px" @click="$router.push(`/viet/${u.id}/${w.id}`)">
        <span class="tag">{{ w.kind }}</span><b>{{ w.title }}</b>
        <span class="mute small">{{ w.src }} · {{ w.min }}–{{ w.max }} từ</span>
        <span v-if="history(w.id).length" class="small" style="color:var(--ok)">Đã viết {{ history(w.id).length }} lần · tự chấm gần nhất {{ history(w.id).at(-1).score }}/10</span>
        <span v-else-if="S.drafts[w.id]" class="small" style="color:var(--acc)">Có bản nháp</span>
      </button>
    </div>
  </template>
</template>
