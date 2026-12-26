import type { Assembly } from '../types'
import manualUrl from './manual.pdf'
import { steps } from './steps'

export const gt1Evo: Assembly = {
  id: 'gt1-evo',
  name: 'GT1-EVO',
  manufacturer: 'Sim-Lab',
  manualUrl,
  flipAxisHeight: 40,
  steps,
  loadModel: async () => (await import('./model')).buildModel(),
}
