import type { Assembly } from '../types'
import manualUrl from './manual.pdf'
import { steps } from './steps'

export const tr120s: Assembly = {
  id: 'tr120s',
  name: 'TR120S',
  manufacturer: 'Trak Racer',
  manualUrl,
  flipAxisHeight: 60,
  steps,
  loadModel: async () => (await import('./model')).buildModel(),
}
