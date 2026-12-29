import { createRouter, createWebHistory } from 'vue-router'
import { findAssembly } from './assemblies'
import { countVisit } from './count'
import AssembliesPage from './pages/AssembliesPage.vue'

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior: (_to, _from, savedPosition) => savedPosition ?? { top: 0 },
  routes: [
    { path: '/', name: 'assemblies', component: AssembliesPage },
    {
      path: '/:assemblyId/:stepNumber(\\d+)?',
      name: 'assembly',
      component: () => import('./pages/AssemblyPage.vue'),
      beforeEnter: (to) => !!findAssembly(String(to.params.assemblyId)) || { name: 'assemblies' },
      props: ({ params }) => {
        const assembly = findAssembly(String(params.assemblyId))!
        const stepNumber = Number(params.stepNumber) || 1
        return { assembly, stepNumber: Math.min(stepNumber, assembly.steps.length) }
      },
    },
    { path: '/:path(.*)*', redirect: { name: 'assemblies' } },
  ],
})

// Moving between the Steps of one guide is not a new visit.
router.afterEach((to, from) => {
  if (to.name === from.name && to.params.assemblyId === from.params.assemblyId) return
  countVisit(to.params.assemblyId as string | undefined)
})
