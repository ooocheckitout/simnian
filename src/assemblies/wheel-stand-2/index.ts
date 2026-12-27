import type { Assembly } from '../types'
import { box } from './box'
import manualUrl from './manual.pdf'
import { steps } from './steps'

export const wheelStand2: Assembly = {
  id: 'wheel-stand-2',
  name: 'Wheel Stand 2.0',
  manufacturer: 'Next Level Racing',
  manualUrl,
  flipAxisHeight: 390,
  steps,
  box,
  finishes: {
    profile: /^(Wheel stand|Shifter mount|Shifter arm)$/,
    cap: /^(Knob|Foot)/,
    plate: /plate|bracket|^Cradle/i,
  },
  loadModel: async () => (await import('./model')).buildModel(),
}
