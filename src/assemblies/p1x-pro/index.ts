import type { Assembly } from '../types'
import manualUrl from './manual.pdf'
import { steps } from './steps'

export const p1xPro: Assembly = {
  id: 'p1x-pro',
  name: 'P1X Pro',
  manufacturer: 'Sim-Lab',
  manualUrl,
  flipAxisHeight: 80,
  steps,
  loadModel: async () => (await import('./model')).buildModel(),
}
