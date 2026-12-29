import { ViteSSG } from 'vite-ssg'
import './style.css'
import App from './App.vue'
import { guides, routes } from './routes'

export const createApp = ViteSSG(
  App,
  { routes, scrollBehavior: (_to, _from, savedPosition) => savedPosition ?? { top: 0 } },
)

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
