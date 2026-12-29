import { ViteSSG } from 'vite-ssg'
import './style.css'
import App from './App.vue'
import { countVisit } from './count'
import { guides, routes } from './routes'

export const createApp = ViteSSG(
  App,
  { routes, scrollBehavior: (_to, _from, savedPosition) => savedPosition ?? { top: 0 } },
  ({ router, isClient }) => {
    if (!isClient) return
    // Moving between the Steps of one guide is not a new visit.
    router.afterEach((to, from) => {
      if (to.name === from.name) return
      countVisit(to.name === 'home' ? undefined : String(to.name))
    })
  },
)

/** The build writes one HTML file for each of these: the start page, every guide and every Step. */
export async function includedRoutes() {
  const pages = await Promise.all(guides.map(({ page }) => page()))
  return [
    '/',
    ...pages.flatMap(({ guide: { id, steps, stepCount } }) => {
      if (steps.length !== stepCount) {
        throw new Error(`${id} in src/routes.ts must say stepCount: ${steps.length}`)
      }
      return [`/${id}`, ...steps.map((_, index) => `/${id}/${index + 1}`)]
    }),
  ]
}
