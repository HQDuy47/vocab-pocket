// ?u=<unit id> lọc theo chủ đề; flashcard thêm ?review=1 để chỉ ôn từ đến hạn; bài test thêm ?phan=<tên phần> để chọn sẵn phần.
const unitProp = r => ({ uid: r.query.u || null });
export const practiceRoutes = [
  { path: '/luyen-tap', component: () => import('./PracticeView.vue'), props: unitProp },
  { path: '/luyen-tap/flashcard', component: () => import('./FlashcardsView.vue'), props: r => ({ ...unitProp(r), review: r.query.review === '1' }) },
  { path: '/luyen-tap/ghep-tu', component: () => import('./BuilderView.vue'), props: unitProp },
  { path: '/luyen-tap/phau-thuat', component: () => import('./DissectView.vue'), props: unitProp },
  { path: '/luyen-tap/giai-phau', component: () => import('./AnatomyView.vue'), props: unitProp },
  { path: '/luyen-tap/noi-nhanh', component: () => import('./SpeedMatchView.vue'), props: unitProp },
  { path: '/luyen-tap/bai-test', component: () => import('./TestsView.vue') },
  { path: '/luyen-tap/bai-test/:id', component: () => import('./TestView.vue'), props: r => ({ id: r.params.id, part: r.query.phan || '' }) },
];
