<script setup>
import { useRouter } from 'vue-router';
import { UNITS } from '../../data/units.js';
import { S, due, streak, unitPct, unitAvg } from '../../shared/store.js';

const router = useRouter();
const d = due().length;
const learned = Object.values(S.cards).filter(c => c.b >= 2).length;
const started = Object.keys(S.cards).length > 0;
const next = UNITS.find(u => unitPct(u) < 100) || UNITS[0];
const goToday = () => router.push(d ? '/luyen-tap/flashcard?review=1' : `/hoc/${next.id}/vocab`);
</script>

<template>
  <section class="hero">
    <div class="today">
      <svg class="deco" viewBox="0 0 100 100" fill="none" stroke="#fff" stroke-width="6"><path d="M0 60h25l8-22 12 44 10-30 6 8h39"/></svg>
      <span class="small" style="opacity:.85">Hôm nay</span>
      <h2>{{ d ? d + ' từ cần ôn' : started ? 'Bạn đã ôn xong hôm nay' : 'Bắt đầu học thôi' }}</h2>
      <span>{{ d ? 'Ôn các từ bạn hay sai để nhớ lâu hơn.' : (started ? 'Tiếp tục với ' : 'Mở đầu với chủ đề ') + next.vi + '.' }}</span>
      <button class="btn" @click="goToday">{{ d ? 'Ôn ngay' : 'Học tiếp' }}</button>
    </div>
    <div class="stats">
      <div class="stat"><b>{{ streak() }}</b><span>ngày liên tiếp</span></div>
      <div class="stat"><b>{{ learned }}</b><span>từ đã thuộc</span></div>
      <div class="stat"><b>{{ Object.keys(S.ex).length }}</b><span>bài đã làm</span></div>
      <div class="stat"><b>{{ S.writing.length }}</b><span>bài viết</span></div>
    </div>
  </section>
  <div class="sec-h"><h2>Chủ đề</h2><span class="mute small">{{ UNITS.length }} chủ đề · ghép từ 2 giáo trình</span></div>
  <div class="grid">
    <button v-for="(u, i) in UNITS" :key="u.id" class="card unit" :style="{ '--u': u.color }" @click="router.push(`/hoc/${u.id}/vocab`)">
      <span class="n">CHỦ ĐỀ {{ i + 1 }}</span>
      <h3>{{ u.vi }}</h3>
      <span class="mute small">{{ u.title }} · {{ u.vocab.length }} từ · {{ u.ex.length }} bài tập</span>
      <div class="bar"><i :style="{ width: unitPct(u) + '%', background: u.color }"></i></div>
      <span class="small mute">{{ unitPct(u) }}% đã làm{{ unitAvg(u) != null ? ' · điểm TB ' + unitAvg(u) + '%' : '' }}</span>
    </button>
  </div>
  <p class="note">Câu hỏi trích từ <i>English in Medicine – A Handbook for Health Professions</i> và <i>English in Medicine for Postgraduates</i> (ĐH Y Dược TP.HCM). Đáp án, lời giải thích, nghĩa tiếng Việt và bài mẫu do người biên soạn app soạn, cần giáo viên kiểm tra. Tiến độ được lưu trên trình duyệt này.</p>
</template>
