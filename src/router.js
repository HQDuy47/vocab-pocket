import { createRouter, createWebHashHistory } from 'vue-router';
import { learnRoutes } from './features/learn/routes.js';
import { exerciseRoutes } from './features/exercises/routes.js';
import { practiceRoutes } from './features/practice/routes.js';
import { accountRoutes } from './features/account/routes.js';
import { onboardingRoutes } from './features/onboarding/routes.js';
import { progressRoutes } from './features/progress/routes.js';
import { adminRoutes } from './features/admin/routes.js';
import { isWelcomed } from './shared/welcome.js';

export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    ...learnRoutes, ...exerciseRoutes, ...practiceRoutes, ...progressRoutes, ...accountRoutes, ...onboardingRoutes, ...adminRoutes,
    { path: '/:p(.*)*', redirect: '/hoc' },
  ],
  scrollBehavior: () => ({ top: 0 }),
});

// người mới mở link nào cũng qua phần giới thiệu trước, rồi được đưa về đúng link đó
router.beforeEach(to => isWelcomed() || to.meta.bare || { path: '/gioi-thieu', query: { next: to.fullPath } });
