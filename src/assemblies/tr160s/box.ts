import { boxPart } from '../box'
import type { Box } from '../types'

export const box: Box = {
  page: 4,
  tools: [
    { picture: 'hex-key', name: 'Hex keys', label: 'Hex 5, 6 mm', size: '5, 6 mm' },
  ],
  groups: [
    {
      name: 'Components',
      parts: [
        boxPart('TR-4040-460', '460 mm', 2),
        boxPart('TR-12040-180', '120x40, 180 mm', 2),
        boxPart('TR-12040-780', '120x40, 780 mm', 2),
        boxPart('TR-16040-500', '160x40, 500 mm', 2),
        boxPart('TR-16040-500-R', 'Rear end', 2, { partNumber: 'TR-16040-580-R' }),
        boxPart('TR-16040-580', '160x40, 580 mm', 2),
        boxPart('TR-16040-780', '160x40, 780 mm', 2),
        boxPart('CB-40', '40x40 bracket', 8),
        boxPart('BC-160', '40x160 bracket', 6),
        boxPart('EC-40', '40x40 cap', 4),
        boxPart('EC-120', '40x120 cap', 2),
        boxPart('CMC', 'Cable clip', 10),
        boxPart('FLP', 'Front logo plate', 1),
        boxPart('PS-780-R', 'Red strip, 780 mm', 4),
        boxPart('PS-500-R', 'Red strip, 500 mm', 4),
        boxPart('PS-460-R', 'Red strip, 460 mm', 2),
        boxPart('SS-01', 'Slider bar', 1),
        boxPart('SS-02', 'Seat slider', 2),
        boxPart('BCH', 'Middle connector', 2),
        boxPart('WM-TR1-FN', 'Wheel spacer', 2),
        boxPart('WM-TR1-PP', 'Outer plate', 2),
        boxPart('WM-TR1-WP', 'Inner plate', 2),
        boxPart('FR-01', 'Rubber foot', 6),
        boxPart('MC-S', 'Connector plate', 2),
      ],
    },
    {
      name: 'Screws, nuts and washers',
      parts: [
        boxPart('NS-M8', 'M8 T-nut', 58),
        boxPart('WF-M8-20', 'M8 x 20 washer', 4),
        boxPart('WL-M8', 'M8 lock washer', 8),
        boxPart('SF-M8-16', 'M8 x 16 flat', 40),
        boxPart('SF-M8-20', 'M8 x 20 flat', 24),
        boxPart('SH-M8-14', 'M8 x 14', 4),
        boxPart('SH-M8-16', 'M8 x 16', 4, { partNumber: 'SH-M8-14' }),
        boxPart('SH-M8-20', 'M8 x 20', 6),
        boxPart('SH-M8-35', 'M8 x 35', 8),
      ],
    },
  ],
}
