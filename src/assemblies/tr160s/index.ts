import { finishes } from '../trak-racer/finishes'
import type { Assembly } from '../types'
import { box } from './box'
import manualUrl from './manual.pdf'
import { steps } from './steps'

export const tr160s: Assembly = {
  id: 'tr160s',
  name: 'TR160S',
  manufacturer: 'Trak Racer',
  manualUrl,
  flipAxisHeight: 80,
  steps,
  box,
  finishes,
  loadModel: async () => (await import('./model')).buildModel(),
}
