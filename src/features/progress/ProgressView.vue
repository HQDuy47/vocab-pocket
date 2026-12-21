<script setup>
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { UNITS } from '../../data/units.js';
import { dayStr } from '../../shared/utils.js';
import { S, ALLV, VMAP, streak, unitPct, unitAvg, resetProgress } from '../../shared/store.js';

const router = useRouter();
const cards = computed(() => Object.entries(S.cards).filter(([t]) => VMAP[t]));
const hard = computed(() => cards.value.filter(([, c]) => c.w > 0).sort((a, b) => b[1].w - a[1].w).slice(0, 15));
const tot = computed(() => cards.value.reduce((a, [, c]) => a + c.r + c.w, 0));
const ok = computed(() => cards.value.reduce((a, [, c]) => a + c.r, 0));
const last14 = [...Array(14)].map((_, k) => { const d = new Date(); d.setDate(d.getDate() - 13 + k); return dayStr(d); });
const today = dayStr();
const dm = s => s.split('-').reverse().slice(0, 2).join('/');

function reviewHard() { hard.value.forEach(([t]) => { S.cards[t].due = today; }); router.push('/luyen-tap/flashcard?review=1'); }
const sure = ref(false);
function reset() { if (sure.value) { resetProgress(); sure.value = false; } else sure.value = true; }
</script>

<template>
  <h2 style="font-size:clamp(26px,5vw,36px)">Tiến độ của bạn</h2>
  <div class="stats" style="grid-template-columns:repeat(auto-fit,minmax(140px,1fr));margin:16px 0">
    <div class="stat"><b>{{ streak() }}</b><span>ngày liên tiếp</span></div>
    <div class="stat"><b>{{ S.days.length }}</b><span>ngày đã học</span></div>
    <div class="stat"><b>{{ cards.filter(([, c]) => c.b >= 2).length }}</b><span>từ đã thuộc / {{ ALLV.length }}</span></div>
    <div class="stat"><b>{{ tot ? Math.round(ok / tot * 100) + '%' : '–' }}</b><span>tỉ lệ nhớ từ</span></div>
  </div>
  <div class="card"><b>14 ngày gần đây</b>
    <div style="display:grid;grid-template-columns:repeat(14,1fr);gap:4px;margin-top:10px">
      <div v-for="d in last14" :key="d" :title="d" :style="{ aspectRatio: 1, borderRadius: '6px', background: S.days.includes(d) ? 'var(--teal)' : 'var(--line)' }"></div>
    </div>
  </div>

  <div class="sec-h"><h2>Theo chủ đề</h2></div>
  <div v-for="u in UNITS" :key="u.id" class="card" style="margin-bottom:12px">
    <div style="display:flex;justify-content:space-between;gap:10px"><b>{{ u.vi }}</b><span class="mute small">{{ unitPct(u) }}% đã làm{{ unitAvg(u) != null ? ' · TB ' + unitAvg(u) + '%' : '' }}</span></div>
    <div style="margin-top:10px;display:grid;gap:6px">
      <div v-for="e in u.ex" :key="e.id" style="display:grid;grid-template-columns:minmax(0,1fr) 90px 44px;gap:8px;align-items:center" class="small">
        <span>{{ e.title }}</span>
        <div class="bar"><i :style="{ width: (S.ex[e.id]?.best ?? 0) + '%', background: S.ex[e.id] && S.ex[e.id].best < 80 ? 'var(--bad)' : 'var(--teal)' }"></i></div>
        <b style="text-align:right">{{ S.ex[e.id] ? S.ex[e.id].best + '%' : '–' }}</b>
      </div>
    </div>
  </div>

  <div class="sec-h"><h2>Từ hay sai</h2><button v-if="hard.length" class="btn ghost" @click="reviewHard">Ôn ngay</button></div>
  <div v-if="hard.length" class="card"><table>
    <thead><tr><th>Từ</th><th>Nghĩa</th><th>Sai</th><th>Ôn lại</th></tr></thead>
    <tbody><tr v-for="[t, c] in hard" :key="t">
      <td><b>{{ t }}</b></td><td>{{ VMAP[t].v }}</td><td>{{ c.w }}</td>
      <td><span v-if="c.due <= today" style="color:var(--acc);font-weight:600">hôm nay</span><template v-else>{{ dm(c.due) }}</template></td>
    </tr></tbody>
  </table></div>
  <p v-else class="mute">Chưa có. Từ bạn làm sai sẽ được ghi lại ở đây.</p>

  <div class="sec-h"><h2>Bài viết</h2></div>
  <div v-if="S.writing.length" class="card"><table>
    <thead><tr><th>Ngày</th><th>Đề</th><th>Số từ</th><th>Tự chấm</th></tr></thead>
    <tbody><tr v-for="(x, k) in S.writing.slice().reverse()" :key="k">
      <td>{{ x.at.split('-').reverse().join('/') }}</td><td>{{ x.title }}</td><td>{{ x.words }}</td><td><b>{{ x.score }}/10</b></td>
    </tr></tbody>
  </table></div>
  <p v-else class="mute">Chưa có bài viết nào.</p>

  <details class="note">
    <summary>Xóa toàn bộ tiến độ</summary>
    <p>Tiến độ chỉ lưu trên trình duyệt này. Xóa sẽ không khôi phục được.</p>
    <button class="btn ghost" @click="reset">{{ sure ? 'Chạm lần nữa để xác nhận' : 'Xóa tiến độ' }}</button>
  </details>
</template>
