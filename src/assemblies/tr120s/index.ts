import { finishes } from '../trak-racer/finishes'
import type { Assembly } from '../types'
import { box } from './box'
import manualUrl from './manual.pdf'
import { steps } from './steps'

export const tr120s: Assembly = {
  id: 'tr120s',
  name: 'TR120S',
  manufacturer: 'Trak Racer',
  manualUrl,
  flipAxisHeight: 60,
  steps,
  box,
  finishes,
  loadModel: async () => (await import('./model')).buildModel(),
}
