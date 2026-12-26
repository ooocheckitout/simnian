import type { Assembly } from '../types'
import manualUrl from './manual.pdf'
import { steps } from './steps'

export const gtOmegaPrime: Assembly = {
  id: 'gt-omega-prime',
  name: 'Prime',
  manufacturer: 'GT Omega',
  manualUrl,
  flipAxisHeight: 80,
  steps,
  loadModel: async () => (await import('./model')).buildModel(),
}
