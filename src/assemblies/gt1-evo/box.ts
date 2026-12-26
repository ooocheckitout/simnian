import { boxPart } from '../box'
import type { Box } from '../types'

export const box: Box = {
  page: 22,
  tools: [
    { picture: 'hex-key', name: 'Hex keys', label: 'Hex 5, 6 mm', size: '5, 6 mm' },
    { picture: 'spanner', name: 'Spanner', label: '13 mm', size: '13 mm' },
    { picture: 'screwdriver', name: 'Flathead screwdriver', label: 'Screwdriver' },
    { picture: 'mallet', name: 'Rubber mallet', label: 'Mallet' },
    { picture: 'tape-measure', name: 'Tape measure', label: 'Tape' },
  ],
  groups: [
    {
      name: 'Profiles and plates',
      parts: [
        boxPart('A1', '1350 mm', 2),
        boxPart('A2', '580 mm', 2),
        boxPart('A3', '500 mm', 3),
        boxPart('A4', '400 mm', 1),
        boxPart('A5', '200 mm', 2),
        boxPart('A6', '500 mm slim', 2),
        boxPart('A7', 'Pedal deck', 1),
        boxPart('A8', 'Wheel deck', 1),
        boxPart('A9', 'Left plate', 1),
        boxPart('A10', 'Right plate', 1),
        boxPart('A11', 'Bracket', 28),
        boxPart('A12', 'Bracket cap', 28),
        boxPart('A13', '80x40 cap', 9),
        boxPart('A14', '40x40 cap', 4),
        boxPart('B1', 'Rubber foot', 4),
      ],
    },
    {
      name: 'Bolts, nuts and washers',
      parts: [
        boxPart('A15', 'M8 x 25', 4),
        boxPart('A16', 'M8 x 20', 4, { partNumber: 'A15', scale: 0.92 }),
        boxPart('A17', 'M8 x 16', 72),
        boxPart('A18', 'M8 x 12', 4, { partNumber: 'A17', scale: 0.9 }),
        boxPart('A19', 'M6 x 20', 20, { partNumber: 'A15', scale: 0.75 }),
        boxPart('A20', 'M6 x 16', 10, { partNumber: 'A17', scale: 0.75 }),
        boxPart('A21', 'M5 x 25', 12, { partNumber: 'A15', scale: 0.66 }),
        boxPart('A22', 'M8 washer', 86),
        boxPart('A23', 'M6 washer', 24, { partNumber: 'A22', scale: 0.75 }),
        boxPart('A24', 'M5 washer', 24, { partNumber: 'A22', scale: 0.6 }),
        boxPart('A25', 'M8 lock-nut', 8),
        boxPart('A26', 'M6 lock-nut', 12, { partNumber: 'A25', scale: 0.75 }),
        boxPart('A27', 'M5 lock-nut', 12, { partNumber: 'A25', scale: 0.62 }),
        boxPart('A28', 'M8 slot-nut', 70),
        boxPart('A29', 'M6 slot-nut', 12, { partNumber: 'A28', scale: 0.85 }),
        boxPart('B2', 'M8 x 20 round', 4),
        boxPart('B3', 'M8 slot-nut, foot', 4),
      ],
    },
  ],
}
