import type { Assembly } from '../types'
import { box } from './box'
import manualUrl from './manual.pdf'
import { steps } from './steps'

export const p1xPro: Assembly = {
  id: 'p1x-pro',
  name: 'P1X Pro',
  manufacturer: 'Sim-Lab',
  manualUrl,
  flipAxisHeight: 80,
  steps,
  box,
  finishes: {
    profile: /^(A\d|B[12]|C[12])$/,
    cap: /^B([4-8]|22)$/,
    plate: /^(B3|B9|B1[012]|B21|C3|D1)$/,
  },
  seatRailPages: [8],
  loadModel: async () => (await import('./model')).buildModel(),
}
