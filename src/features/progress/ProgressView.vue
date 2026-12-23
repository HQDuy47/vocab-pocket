<script setup>
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { dayStr } from '../../shared/utils.js';
import { useContentStore } from '../../shared/content.js';
import { useAccountStore } from '../../shared/account.js';
import { useProgressStore } from '../../shared/store.js';
import Skeleton from '../../shared/components/Skeleton.vue';
import { loadTests } from '../practice/lib/test.js';

const { units, allVocab, vocabMap } = useContentStore();
const account = useAccountStore();
const S = useProgressStore();
const { streak, unitPct, unitAvg, resetProgress } = S;
const router = useRouter();
const cards = computed(() => Object.entries(S.cards).filter(([t]) => vocabMap[t]));
const hard = computed(() => cards.value.filter(([, c]) => c.w > 0).sort((a, b) => b[1].w - a[1].w).slice(0, 15));
const tot = computed(() => cards.value.reduce((a, [, c]) => a + c.r + c.w, 0));
const ok = computed(() => cards.value.reduce((a, [, c]) => a + c.r, 0));
const last14 = [...Array(14)].map((_, k) => { const d = new Date(); d.setDate(d.getDate() - 13 + k); return dayStr(d); });
const today = dayStr();
const dm = s => s.split('-').reverse().slice(0, 2).join('/');

// điểm bài test; phần nào đúng ít nhất nằm trên cùng
const tests = ref([]), state = ref('loading'); // loading | ready | error
async function load() {
  state.value = 'loading';
  try { tests.value = await loadTests(); state.value = 'ready'; } catch (e) { console.error(e); state.value = 'error'; }
}
load();
const testUrl = (t, part) => ({ path: '/luyen-tap/bai-test/' + t.id, query: part && { phan: part } });
const partsOf = t => t.sections.map(s => ({ title: s.title, ...S.ex[t.id]?.parts?.[s.title] })).filter(p => p.n)
  .map(p => ({ ...p, pct: Math.round(p.r / p.n * 100) })).sort((a, b) => a.pct - b.pct);

function reviewHard() { hard.value.forEach(([t]) => { S.cards[t].due = today; }); router.push('/luyen-tap/flashcard?review=1'); }
const sure = ref(false);
function reset() { if (sure.value) { resetProgress(); sure.value = false; } else sure.value = true; }
</script>

<template>
  <h2 class="page-h">Tiến độ của bạn</h2>
  <div class="card acc-row">
    <span>{{ !account.email ? 'Đăng nhập để học tiếp trên máy khác.' : account.status === 'error' ? 'Chưa đồng bộ được với tài khoản.' : account.email }}</span>
    <RouterLink class="btn ghost" to="/tien-do/tai-khoan">{{ account.email ? 'Tài khoản' : 'Đăng nhập' }}</RouterLink>
  </div>
  <div class="stats" style="grid-template-columns:repeat(auto-fit,minmax(140px,1fr));margin:var(--space-md) 0">
    <div class="stat"><b>{{ streak() }}</b><span>ngày liên tiếp</span></div>
    <div class="stat"><b>{{ S.days.length }}</b><span>ngày đã học</span></div>
    <div class="stat"><b>{{ cards.filter(([, c]) => c.b >= 2).length }}</b><span>từ đã thuộc / {{ allVocab.length }}</span></div>
    <div class="stat"><b>{{ tot ? Math.round(ok / tot * 100) + '%' : '–' }}</b><span>tỉ lệ nhớ từ</span></div>
  </div>
  <div class="card"><b>14 ngày gần đây</b>
    <div class="days">
      <i v-for="d in last14" :key="d" :title="d" :class="{ on: S.days.includes(d) }"></i>
    </div>
  </div>

  <div class="sec-h"><h2>Theo chủ đề</h2></div>
  <div v-for="u in units" :key="u.id" class="card" style="margin-bottom:var(--space-sm)">
    <div style="display:flex;justify-content:space-between;gap:var(--space-sm)"><b>{{ u.vi }}</b><span class="mute small">{{ unitPct(u) }}% đã làm{{ unitAvg(u) != null ? ', TB ' + unitAvg(u) + '%' : '' }}</span></div>
    <div style="margin-top:var(--space-sm);display:grid;gap:var(--space-xs)">
      <div v-for="e in u.ex" :key="e.id" class="exbar small">
        <span>{{ e.title }}</span>
        <div class="bar"><i :class="{ low: S.ex[e.id] && S.ex[e.id].best < 80 }" :style="{ width: (S.ex[e.id]?.best ?? 0) + '%' }"></i></div>
        <b style="text-align:right">{{ S.ex[e.id] ? S.ex[e.id].best + '%' : '–' }}</b>
      </div>
    </div>
  </div>

  <div class="sec-h"><h2>Bài test</h2></div>
  <Skeleton v-if="state === 'loading'" />
  <template v-else-if="state === 'error'">
    <p>Không tải được bài test. Kiểm tra mạng rồi thử lại.</p>
    <div class="actions"><button class="btn ghost" @click="load">Thử lại</button></div>
  </template>
  <template v-else>
    <div v-for="t in tests" :key="t.id" class="card" style="margin-bottom:var(--space-sm)">
      <div class="acc-row" style="margin-top:0">
        <div><b>{{ t.title }}</b><br><span class="mute small">{{ S.ex[t.id]?.n ? 'Điểm cao nhất ' + S.ex[t.id].best + '%' : partsOf(t).length ? 'Mới luyện từng phần, chưa làm cả đề' : 'Chưa làm' }}</span></div>
        <RouterLink class="btn ghost" :to="testUrl(t)" :aria-label="'Làm ' + t.title">Làm bài</RouterLink>
      </div>
      <template v-if="partsOf(t).length">
        <p class="mute small">Tỉ lệ đúng từng phần, tính các câu đã trả lời. Chạm vào một phần để luyện.</p>
        <RouterLink v-for="p in partsOf(t)" :key="p.title" class="exbar small" :to="testUrl(t, p.title)">
          <span>{{ p.title }}</span>
          <div class="bar"><i :class="{ low: p.pct < 80 }" :style="{ width: p.pct + '%' }"></i></div>
          <b style="text-align:right">{{ p.r }}/{{ p.n }}</b>
        </RouterLink>
      </template>
    </div>
  </template>

  <div class="sec-h"><h2>Từ hay sai</h2><button v-if="hard.length" class="btn ghost" @click="reviewHard">Ôn ngay</button></div>
  <div v-if="hard.length" class="card"><table>
    <thead><tr><th>Từ</th><th>Nghĩa</th><th>Sai</th><th>Ôn lại</th></tr></thead>
    <tbody><tr v-for="[t, c] in hard" :key="t">
      <td><b>{{ t }}</b></td><td>{{ vocabMap[t].v }}</td><td>{{ c.w }}</td>
      <td><span v-if="c.due <= today" style="color:var(--color-flag);font-weight:600">hôm nay</span><template v-else>{{ dm(c.due) }}</template></td>
    </tr></tbody>
  </table></div>
  <p v-else class="mute">Chưa có. Từ bạn làm sai sẽ được ghi lại ở đây.</p>

  <details class="note">
    <summary>Xóa toàn bộ tiến độ</summary>
    <p>{{ account.email ? 'Tiến độ sẽ bị xóa khỏi tài khoản và mọi máy đang đăng nhập.' : 'Tiến độ chỉ lưu trên trình duyệt này.' }} Xóa sẽ không khôi phục được.</p>
    <button class="btn ghost" @click="reset">{{ sure ? 'Chạm lần nữa để xác nhận' : 'Xóa tiến độ' }}</button>
  </details>
</template>
