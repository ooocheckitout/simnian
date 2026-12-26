import type { Assembly } from '../types'
import { steps } from './steps'

export const gt1Evo: Assembly = {
  id: 'gt1-evo',
  name: 'GT1-EVO',
  manufacturer: 'Sim-Lab',
  manualUrl:
    'https://cdn.shopify.com/s/files/1/0665/7268/1510/files/120_-_GT1-EVO_a7ce9621-0152-43b6-8983-c7c1f76fc256.pdf?v=1780405704',
  flipAxisHeight: 40,
  steps,
  loadModel: async () => (await import('./model')).buildModel(),
}
