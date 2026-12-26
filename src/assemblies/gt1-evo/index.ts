import type { Assembly } from '../types'
import { box } from './box'
import manualUrl from './manual.pdf'
import { steps } from './steps'

export const gt1Evo: Assembly = {
  id: 'gt1-evo',
  name: 'GT1-EVO',
  manufacturer: 'Sim-Lab',
  manualUrl,
  flipAxisHeight: 40,
  steps,
  box,
  finishes: { profile: /^A[1-6]$/, cap: /^(A1[234]|B1)$/, plate: /^A([789]|1[01])$/ },
  seatRailPages: [7, 8],
  loadModel: async () => (await import('./model')).buildModel(),
}
