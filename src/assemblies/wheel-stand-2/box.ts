import { boxPart } from '../box'
import type { Box } from '../types'

const M6_SCALE = 0.75

export const box: Box = {
  page: 5,
  tools: [{ picture: 'hex-key', name: 'Allen keys', label: 'M6 and M8', size: 'M6, M8' }],
  groups: [
    {
      name: 'Stand and plates',
      parts: [
        boxPart('Wheel stand', 'Wheel stand', 1),
        boxPart('Pedal plate', 'Pedal plate', 1),
        boxPart('Pedal bracket', 'Pedal plate bracket', 2),
        boxPart('Wheel plate', 'Wheel plate', 1),
        boxPart('Shifter mount', 'Mounting arm', 1),
        boxPart('Shifter arm', 'Shifter arm', 1),
        boxPart('Shifter plate', 'Shifter plate', 1),
        boxPart('Handbrake plate', 'Hand brake plate', 1),
        boxPart('Cradle', 'Gaming chair cradle', 1),
        boxPart('Cradle bracket', 'Cradle bracket', 2),
        boxPart('Foot', 'Foot', 4),
      ],
    },
    {
      name: 'Small parts',
      parts: [
        boxPart('M8 x 16', 'M8 x 16', 14),
        boxPart('M8 x 55', 'M8 x 55', 8),
        boxPart('M8 washer', 'M8 washer', 22),
        boxPart('M8 nut', 'M8 flange nut', 8),
        boxPart('Knob 16', 'M8 knob, 16 mm', 6),
        boxPart('Knob 55', 'M8 knob, 55 mm', 2),
        boxPart('M6 x 16', 'M6 x 16', 14, { partNumber: 'M8 x 16', scale: M6_SCALE }),
        boxPart('M6 washer', 'M6 washer', 14, { partNumber: 'M8 washer', scale: M6_SCALE }),
        boxPart('M6 nut', 'M6 flange nut', 14, { partNumber: 'M8 nut', scale: M6_SCALE }),
      ],
    },
  ],
}
