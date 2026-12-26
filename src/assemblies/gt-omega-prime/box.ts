import { boxPart } from '../box'
import type { Box } from '../types'

export const box: Box = {
  page: 4,
  tools: [
    { picture: 'hex-key', name: 'Hex keys', label: 'Hex 4, 5, 6 mm', size: '4, 5, 6 mm' },
    { picture: 'spanner', name: 'Spanner', label: '10, 13, 14 mm', size: '10, 13, 14 mm' },
  ],
  groups: [
    {
      name: 'Profiles and plates',
      parts: [
        boxPart('1', '1370 mm', 2),
        boxPart('2', '500 mm', 2),
        boxPart('3', '780 mm', 2),
        boxPart('4', '800 mm', 1),
        boxPart('5', '320 mm', 1),
        boxPart('6', '40x40, 500 mm', 2),
        boxPart('7', 'Sandwich plate', 2),
        boxPart('8', 'Small plate', 1),
        boxPart('9', 'Shifter plate', 1),
        boxPart('10', 'Side bracket', 1),
        boxPart('11', '40x40 cap', 6),
        boxPart('12', '120x40 cap', 4),
        boxPart('13', '160x40 cap', 4),
        boxPart('14', 'Foot', 6),
        boxPart('Wheel deck', 'Wheel deck', 1),
      ],
    },
    {
      name: 'Small parts',
      parts: [
        boxPart('Countersunk', 'Countersunk', 19),
        boxPart('8 X 16', 'M8 x 16', 36),
        boxPart('8 X 20', 'M8 x 20', 2),
        boxPart('T-Nut', 'T-nut', 63),
        boxPart('Bracket', 'Corner bracket', 16),
        boxPart('6M nut', 'M6 nut', 6),
        boxPart('6 X 16', 'M6 x 16', 12),
        boxPart('6 X 20', 'M6 x 20', 4, { partNumber: '8 X 20', scale: 0.8 }),
      ],
    },
  ],
}
