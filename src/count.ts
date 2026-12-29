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

/** Counts a hit in GoatCounter, after its script has loaded. Blocked scripts count nothing. */
function count(hit: Hit) {
  if (window.goatcounter?.count) return window.goatcounter.count(hit)
  document
    .querySelector('script[data-goatcounter]')
    ?.addEventListener('load', () => window.goatcounter?.count?.(hit), { once: true })
}

// The GoatCounter account also counts another site, so every path names this one.
export const countVisit = (assemblyId = '') =>
  count({ path: `/simnian.com/${assemblyId}`, title: `Simnian ${assemblyId}`.trim() })

export const countEvent = (name: 'start' | 'built', assemblyId: string) =>
  count({ path: `simnian ${name}: ${assemblyId}`, title: `Simnian ${name}: ${assemblyId}`, event: true })
