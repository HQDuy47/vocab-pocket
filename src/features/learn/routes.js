export const learnRoutes = [
  { path: '/hoc', component: () => import('./HomeView.vue') },
  { path: '/hoc/:uid/:sub(vocab|read|ex)?', component: () => import('./UnitView.vue'), props: true },
];
