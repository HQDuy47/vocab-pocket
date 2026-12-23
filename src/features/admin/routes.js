export const adminRoutes = [
  { path: '/quan-tri', component: () => import('./AdminView.vue'), redirect: '/quan-tri/bai-hoc', meta: { bare: true }, children: [
    { path: 'bai-hoc', component: () => import('./UnitsView.vue') },
    { path: 'bai-hoc/:id', component: () => import('./UnitEditView.vue'), props: true },
    { path: 'bai-test', component: () => import('./TestsView.vue') },
    { path: 'bai-test/:id', component: () => import('./TestEditView.vue'), props: true },
    { path: 'nguoi-dung', component: () => import('./UsersView.vue') },
  ] },
];
