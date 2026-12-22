<script setup>
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useContentStore } from '../../shared/content.js';
import { useAccountStore } from '../../shared/account.js';
import { useProgressStore } from '../../shared/store.js';

const { units } = useContentStore();
const account = useAccountStore();
const S = useProgressStore();
const { due, streak, unitPct, unitAvg } = S;
const router = useRouter();
const d = computed(() => due().length);
const learned = computed(() => Object.values(S.cards).filter(c => c.b >= 2).length);
const started = computed(() => Object.keys(S.cards).length > 0);
const next = computed(() => units.find(u => unitPct(u) < 100) || units[0]);
const goToday = () => router.push(d.value ? '/luyen-tap/flashcard?review=1' : `/hoc/${next.value.id}/vocab`);
</script>

<template>
  <section class="hero">
    <div class="today">
      <svg class="deco" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="6" aria-hidden="true"><path d="M0 60h25l8-22 12 44 10-30 6 8h39"/></svg>
      <h2>{{ d ? 'Hôm nay có ' + d + ' từ cần ôn' : started ? 'Hôm nay bạn đã ôn xong' : 'Bắt đầu học thôi' }}</h2>
      <span>{{ d ? 'Ôn các từ bạn hay sai để nhớ lâu hơn.' : (started ? 'Tiếp tục với ' : 'Mở đầu với chủ đề ') + next.vi + '.' }}</span>
      <button class="btn" @click="goToday">{{ d ? 'Ôn ngay' : 'Học tiếp' }}</button>
    </div>
    <div class="stats">
      <div class="stat"><b>{{ streak() }}</b><span>ngày liên tiếp</span></div>
      <div class="stat"><b>{{ learned }}</b><span>từ đã thuộc</span></div>
      <div class="stat"><b>{{ Object.keys(S.ex).length }}</b><span>bài đã làm</span></div>
    </div>
  </section>
  <div v-if="!account.email" class="card acc-row">
    <span>Đăng nhập để lưu tiến độ và học tiếp trên máy khác.</span>
    <RouterLink class="btn ghost" to="/tien-do/tai-khoan">Đăng nhập</RouterLink>
  </div>
  <div class="sec-h"><h2>Chủ đề</h2><span class="mute small">{{ units.length }} chủ đề, ghép từ 2 giáo trình</span></div>
  <div class="grid">
    <button v-for="(u, i) in units" :key="u.id" class="card unit" @click="router.push(`/hoc/${u.id}/vocab`)">
      <span class="n">Chủ đề {{ i + 1 }}</span>
      <h3>{{ u.vi }}</h3>
      <span class="mute small">{{ u.title }}</span>
      <span class="meta"><span>{{ u.vocab.length }} từ</span><span>{{ u.ex.length }} bài tập</span></span>
      <div class="bar"><i :style="{ width: unitPct(u) + '%' }"></i></div>
      <span class="meta"><span>{{ unitPct(u) }}% đã làm</span><span v-if="unitAvg(u) != null">điểm TB {{ unitAvg(u) }}%</span></span>
    </button>
  </div>
  <p class="note">Câu hỏi trích từ <i>English in Medicine: A Handbook for Health Professions</i> và <i>English in Medicine for Postgraduates</i> (ĐH Y Dược TP.HCM). Đáp án, lời giải thích và nghĩa tiếng Việt do người biên soạn app soạn, cần giáo viên kiểm tra. Tiến độ được lưu trên trình duyệt này, và trong tài khoản nếu bạn đăng nhập.</p>
</template>
