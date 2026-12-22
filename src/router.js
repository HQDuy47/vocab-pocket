import { createRouter, createWebHashHistory } from 'vue-router';
import { learnRoutes } from './features/learn/routes.js';
import { exerciseRoutes } from './features/exercises/routes.js';
import { practiceRoutes } from './features/practice/routes.js';
import { accountRoutes } from './features/account/routes.js';
import { progressRoutes } from './features/progress/routes.js';

export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    ...learnRoutes, ...exerciseRoutes, ...practiceRoutes, ...progressRoutes, ...accountRoutes,
    { path: '/:p(.*)*', redirect: '/hoc' },
  ],
  scrollBehavior: () => ({ top: 0 }),
});
