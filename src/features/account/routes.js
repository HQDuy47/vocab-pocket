export const accountRoutes = [
  { path: '/dang-nhap', component: () => import('./LoginView.vue'), meta: { bare: true } },
  { path: '/tien-do/tai-khoan', component: () => import('./AccountView.vue') },
];
