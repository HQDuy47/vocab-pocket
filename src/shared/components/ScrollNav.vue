<script setup>
// Cột vạch bên phải (đang ở phần nào, bấm để đến đó) và nút lên đầu trang. Tự lấy mốc từ nội dung trong <main>.
import { onBeforeUnmount, onMounted, ref } from 'vue';

const MAX = 20;
const stops = ref([]), cur = ref(0), far = ref(false); // stops: [{ label, el }] hoặc [{ label, at: 0..1 }]
let main, seen, frame = 0;
const room = () => document.documentElement.scrollHeight - innerHeight;

// mốc là tiêu đề các phần; trang chỉ có một phần thì lấy từng câu hỏi; không có gì thì chia đều trang
function findStops() {
  if (room() < innerHeight) return [];
  const heads = [...main.querySelectorAll('.sec-h h2')];
  if (heads.length > 1) return heads.map(el => ({ el, label: el.textContent }));
  const qs = [...main.querySelectorAll('.test-qs > li')], step = Math.ceil(qs.length / MAX);
  if (qs.length > 1) return qs.map((el, i) => ({ el, label: `Câu ${i + 1}` })).filter((_, i) => i % step === 0);
  return [0, .25, .5, .75, 1].map(at => ({ at, label: at ? at * 100 + '% trang' : 'Đầu trang' }));
}
const topOf = s => s.el ? Math.min(s.el.getBoundingClientRect().top + scrollY - 88, room()) : s.at * room(); // 88: chừa thanh trên
function update(rescan) {
  if (rescan) stops.value = findStops();
  far.value = scrollY > innerHeight * .75;
  const i = scrollY >= room() - 2 ? stops.value.length - 1 : stops.value.findLastIndex(s => topOf(s) <= scrollY + 40);
  cur.value = Math.max(i, 0);
}
let rescan = false;
function queue(scan) {
  rescan ||= scan;
  frame ||= requestAnimationFrame(() => { frame = 0; update(rescan); rescan = false; });
}
const onScroll = () => queue(false);
const onResize = () => queue(true);
const go = top => scrollTo({ top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });

onMounted(() => {
  main = document.querySelector('main');
  seen = new ResizeObserver(onResize); // nội dung đổi thì chiều cao đổi theo
  seen.observe(main);
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onResize);
});
onBeforeUnmount(() => {
  seen.disconnect(); cancelAnimationFrame(frame);
  removeEventListener('scroll', onScroll); removeEventListener('resize', onResize);
});
</script>

<template>
  <nav v-if="stops.length" class="spots" aria-label="Vị trí trên trang" :style="{ '--n': stops.length }">
    <button v-for="(s, i) in stops" :key="i" type="button" :aria-label="s.label" :aria-current="i === cur ? 'location' : null" @click="go(topOf(s))"><span aria-hidden="true">{{ s.label }}</span></button>
  </nav>
  <button v-if="far" class="to-top" type="button" aria-label="Lên đầu trang" @click="go(0)">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20V5M5 12l7-7 7 7"/></svg>
  </button>
</template>
