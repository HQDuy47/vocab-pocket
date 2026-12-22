// meta.bare: màn hình đầy, không có thanh trên và thanh điều hướng
export const onboardingRoutes = [
  { path: '/gioi-thieu', component: () => import('./IntroView.vue'), meta: { bare: true } },
];
