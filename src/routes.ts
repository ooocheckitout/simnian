import type { RouteRecordRaw } from 'vue-router'
import type { GuideEntry } from './engine/guide'

/** Every guide, in the order of the start page. The id is the route name and the path. */
export const guides: GuideEntry[] = [
  {
    id: 'gt1-evo',
    name: 'GT1-EVO',
    manufacturer: 'Sim-Lab',
    stepCount: 21,
    page: () => import('./pages/GT1Evo.vue'),
  },
  {
    id: 'p1x-pro',
    name: 'P1X Pro',
    manufacturer: 'Sim-Lab',
    stepCount: 17,
    page: () => import('./pages/P1XPro.vue'),
  },
  {
    id: 'tr120s',
    name: 'TR120S',
    manufacturer: 'Trak Racer',
    stepCount: 28,
    page: () => import('./pages/TR120S.vue'),
  },
  {
    id: 'tr160s',
    name: 'TR160S',
    manufacturer: 'Trak Racer',
    stepCount: 28,
    page: () => import('./pages/TR160S.vue'),
  },
  {
    id: 'gt-omega-prime',
    name: 'Prime',
    manufacturer: 'GT Omega',
    stepCount: 13,
    page: () => import('./pages/GTOmegaPrime.vue'),
  },
  {
    id: 'wheel-stand-2',
    name: 'Wheel Stand 2.0',
    manufacturer: 'Next Level Racing',
    stepCount: 18,
    page: () => import('./pages/WheelStand2.vue'),
  },
]

export const findGuide = (id: string) => guides.find((guide) => guide.id === id)

export const routes: RouteRecordRaw[] = [
  { path: '/', name: 'home', component: () => import('./pages/Home.vue') },
  ...guides.map(
    ({ id, stepCount, page }): RouteRecordRaw => ({
      path: `/${id}/:stepNumber(\\d+)?`,
      name: id,
      component: page,
      props: ({ params }) => ({ stepNumber: Math.min(Number(params.stepNumber) || 1, stepCount) }),
    }),
  ),
  { path: '/:path(.*)*', redirect: { name: 'home' } },
]
