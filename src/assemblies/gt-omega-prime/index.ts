import type { Assembly } from '../types'
import { box } from './box'
import manualUrl from './manual.pdf'
import { steps } from './steps'

export const gtOmegaPrime: Assembly = {
  id: 'gt-omega-prime',
  name: 'Prime',
  manufacturer: 'GT Omega',
  manualUrl,
  flipAxisHeight: 80,
  steps,
  box,
  finishes: {
    profile: /^([1-6]|Tray profile)$/,
    cap: /^1[1-4]$/,
    plate: /^([7-9]|10|Bracket|Wheel deck|Side bracket)$/,
  },
  loadModel: async () => (await import('./model')).buildModel(),
}
