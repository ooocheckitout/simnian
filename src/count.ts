interface Hit {
  path: string
  title: string
  event?: boolean
}

declare global {
  interface Window {
    goatcounter?: { count?(hit: Hit): void }
  }
}

function count(hit: Hit) {
  if (window.goatcounter?.count) return window.goatcounter.count(hit)
  document
    .querySelector('script[data-goatcounter]')
    ?.addEventListener('load', () => window.goatcounter?.count?.(hit), { once: true })
}

export const countVisit = (assemblyId = '') =>
  count({ path: `/simnian.com/${assemblyId}`, title: `Simnian ${assemblyId}`.trim() })

export const countEvent = (name: 'start' | 'built', assemblyId: string) =>
  count({ path: `simnian ${name}: ${assemblyId}`, title: `Simnian ${name}: ${assemblyId}`, event: true })
