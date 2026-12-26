import { boxPart } from '../box'
import type { Box } from '../types'

export const box: Box = {
  page: 3,
  tools: [
    { picture: 'hex-key', name: 'Hex keys', label: 'Hex 5, 6 mm', size: '5, 6 mm' },
  ],
  groups: [
    {
      name: 'Components',
      parts: [
        boxPart('AP-4040-460', '460 mm', 2),
        boxPart('AP-40120-500', '500 mm', 2),
        boxPart('AP-40120-580-1', 'Rear end, 580 mm', 1),
        boxPart('AP-40120-580', '580 mm', 1),
        boxPart('AP-40120-780-B', '780 mm, threaded', 2),
        boxPart('AP-40120-780-A', '780 mm', 2),
        boxPart('MCP-01', 'Connector plate 01', 1),
        boxPart('MCP-02', 'Connector plate 02', 1),
        boxPart('CB-40', '40x40 bracket', 8),
        boxPart('CB-120', '40x120 bracket', 6),
        boxPart('EC-40', '40x40 cap', 4),
        boxPart('EC-120', '40x120 cap', 2),
        boxPart('SSR-R', 'Seat slider right', 1),
        boxPart('SSL-L', 'Seat slider left', 1),
        boxPart('SSL-01', 'Slider lever', 1),
        boxPart('FLP', 'Front logo plate', 1),
        boxPart('FR-01', 'Rubber foot', 6),
        boxPart('PS-6040', 'Red strip, 6040 mm', 1),
        boxPart('CMC', 'Cable clip', 10),
        boxPart('MCP-03', 'Middle connector', 2),
        boxPart('TR-40120-180', '180 mm', 2),
        boxPart('PM', 'Mounting plate', 4),
        boxPart('PIO', 'Outer plate', 2),
        boxPart('PMM', 'Middle plate', 1),
      ],
    },
    {
      name: 'Accessories',
      parts: [
        boxPart('SH-M8-14', 'M8 x 14', 5),
        boxPart('SH-M8-16', 'M8 x 16', 5, { partNumber: 'SH-M8-14' }),
        boxPart('SH-M8-20', 'M8 x 20', 7),
        boxPart('SH-M8-35', 'M8 x 35', 10),
        boxPart('SF-M8-16', 'M8 x 16 flat', 42),
        boxPart('SF-M8-20', 'M8 x 20 flat', 14),
        boxPart('NS-M8', 'M8 slot-nut', 52),
        boxPart('WF-M8-16', 'M8 x 16 washer', 4),
        boxPart('WF-M8-20', 'M8 x 20 washer', 6),
        boxPart('WL-M8', 'M8 lock washer', 9),
      ],
    },
  ],
}
