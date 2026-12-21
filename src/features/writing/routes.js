export const writingRoutes = [
  { path: '/viet', component: () => import('./WritingListView.vue') },
  { path: '/viet/:uid/:wid', component: () => import('./WriteView.vue'), props: true },
];
