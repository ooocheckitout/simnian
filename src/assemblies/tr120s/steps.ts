import { item } from '../item'
import { Phase } from '../phases'
import { SLIDE_NUTS } from '../trak-racer/labels'
import type { Step } from '../types'

const NUT = 'Ball Bearing Nut (AG)'
const FLAT_16 = 'Screw (Flat) M8X16mm (AE)'
const FLAT_20 = 'Screw (Flat) M8x20mm (AF)'
const CAP_14 = 'Hex Screw M8x14mm (AA)'
const CAP_20 = 'Hex Screw M8x20mm (AC)'
const CORNER_BRACKET = 'Corner Bracket 40x40mm (I)'
const TALL_BRACKET = 'Corner Bracket 40x120mm (J)'
const FOOT = 'Rubber Feet (Q)'
const FOOT_WASHER = 'Washer (Flat) (AH)'
const POSITION_LATER = {
  text: 'Adjust position after wheelbase and seat installation.',
  page: 10,
}

export const steps: Step[] = [
  {
    page: 3,
    title: 'Get your tools and count the parts',
    description:
      'The two hex keys are in the box. Check your parts against this page. The guide also covers pedal plate TR80-PBPL2 in its upper position.',
    items: [
      item('5#', '5mm Hex Key', 'X1'),
      item('6#', '6mm Hex Key', 'X1'),
    ],
    itemsTitle: 'Included tools',
    viewDirection: [-0.7, 0.6, 0.9],
    isFinished: true,
  },
  {
    page: 5.1,
    title: 'Put corner brackets on the seat rails',
    description:
      'Bolt one bracket near each end of both 460 mm profiles, all on the inner sides. Manual step 01.',
    items: [
      item('AP-4040-460', 'Aluminum Profile (A)', 'X2'),
      item('CB-40', CORNER_BRACKET, 'X4'),
      item('SF-M8-16', FLAT_16, 'X4'),
      item('NS-M8', NUT, 'X4'),
    ],
    phaseLabels: SLIDE_NUTS,
    viewDirection: [-0.8, 0.7, 0.5],
  },
  {
    page: 5.2,
    title: 'Mount the seat rails on the cross profiles',
    description:
      'Set the seat rails across both 580 mm profiles, 78 mm from their ends and 344 mm apart. Bolt the brackets from above. Manual step 02.',
    items: [
      item('AP-40120-580-1', 'Chassis Rear End (C)', 'X1'),
      item('AP-40120-580', 'Aluminum Profile (D)', 'X1'),
      item('NS-M8', NUT, 'X4'),
      item('SF-M8-16', FLAT_16, 'X4'),
    ],
    dimension: { from: [-40, 122, 212], to: [-40, 122, 290], label: '78mm' },
    phaseLabels: { ...SLIDE_NUTS, [Phase.Dock]: 'Lower the seat rails into place' },
    viewDirection: [-0.8, 0.8, 0.5],
  },
  {
    page: 6.1,
    title: 'Join the seat sliders with the lever',
    description:
      'Fit the slider tabs into the holes on one side of the lever. Squeeze the lever and repeat on the other side. Manual step 03.',
    items: [
      item('SSR-R', 'Seat Slider Right (M)', 'X1'),
      item('SSL-L', 'Seat Slider Left (N), also printed as SSR-L', 'X1'),
      item('SSL-01', 'Seat Slider Lever (O)', 'X1'),
    ],
    phaseLabels: { [Phase.Main]: 'Push the lever onto the sliders' },
    viewDirection: [-0.7, 0.7, 0.6],
    isFocused: true,
  },
  {
    page: 6.2,
    title: 'Bolt down the rear of the sliders',
    description:
      'Set the sliders on the seat rails. Slide them open to reach the rear holes, then bolt both sides. Manual step 04.',
    items: [item('NS-M8', NUT, 'X2'), item('SH-M8-14', CAP_14, 'X2')],
    phaseLabels: { ...SLIDE_NUTS, [Phase.Dock]: 'Lower the sliders into place' },
    viewDirection: [-0.8, 0.7, 0.5],
  },
  {
    page: 6.3,
    title: 'Bolt down the front of the sliders',
    description:
      'Move the sliders the other way to reach the front holes, then bolt both sides. Manual step 05.',
    items: [item('NS-M8', NUT, 'X2'), item('SH-M8-14', CAP_14, 'X2')],
    phaseLabels: SLIDE_NUTS,
    viewDirection: [0.8, 0.8, 0.5],
  },
  {
    page: 6.4,
    title: 'Put corner brackets on the rear side rails',
    description:
      'Bolt two brackets, one above the other, to the inner face of each 500 mm profile. Manual step 06.',
    items: [
      item('AP-40120-500', 'Aluminum Profile (B)', 'X2'),
      item('CB-40', CORNER_BRACKET, 'X4'),
      item('SF-M8-16', FLAT_16, 'X4'),
      item('NS-M8', NUT, 'X4'),
    ],
    phaseLabels: SLIDE_NUTS,
    viewDirection: [-0.6, 0.8, 0.8],
    isFocused: true,
  },
  {
    page: 7.1,
    title: 'Add a foot to each rear side rail',
    description:
      'Turn the rails upside down and bolt a foot near the rear end of each. The manual prints X4 for the fasteners, but its drawing uses one set per foot. Manual step 07.',
    items: [
      item('FR-01', FOOT, 'X2'),
      item('NS-M8', NUT, 'X4'),
      item('SH-M8-20', CAP_20, 'X4'),
      item('WF-M8-16', FOOT_WASHER, 'X4'),
    ],
    phaseLabels: { ...SLIDE_NUTS, [Phase.Main]: 'Place the rubber feet' },
    viewDirection: [-0.7, 0.8, 0.7],
    isFlipped: true,
  },
  {
    page: 7.2,
    title: 'Add two feet to each front side rail',
    description:
      'Bolt a foot near both ends of each 780 mm profile. The manual prints X2 for the feet, but its drawing shows two per rail. Manual step 08.',
    items: [
      item('AP-40120-780-B', 'Aluminum Profile (E)', 'X2'),
      item('FR-01', FOOT, 'X2'),
      item('NS-M8', NUT, 'X4'),
      item('SH-M8-20', CAP_20, 'X4'),
      item('WF-M8-16', FOOT_WASHER, 'X4'),
    ],
    phaseLabels: { ...SLIDE_NUTS, [Phase.Main]: 'Place the rubber feet' },
    viewDirection: [-0.6, 0.8, 0.8],
    isFlipped: true,
  },
  {
    page: 7.3,
    title: 'Join the right side rails with a plate',
    description:
      'Bolt the curved plate across the joint, so the front rail sits further inward. Leave the screws loose. Manual step 09.',
    items: [
      item('MCP-01', 'Middle Connector Plate (G)', 'X1'),
      item('SF-M8-16', FLAT_16, 'X4'),
      item('NS-M8', NUT, 'X4'),
    ],
    phaseLabels: { ...SLIDE_NUTS, [Phase.Main]: 'Place the connector plate' },
    viewDirection: [-0.4, 0.8, 0.9],
    isFlipped: true,
  },
  {
    page: 7.4,
    title: 'Join the left side rails with a plate',
    description:
      'Do the same on the other side with the mirrored plate. Leave the screws loose. Manual step 10.',
    items: [
      item('MCP-02', 'Middle Connector Plate (H)', 'X1'),
      item('SF-M8-16', FLAT_16, 'X4'),
      item('NS-M8', NUT, 'X4'),
    ],
    phaseLabels: { ...SLIDE_NUTS, [Phase.Main]: 'Place the connector plate' },
    viewDirection: [-0.4, 0.8, 0.9],
    isFlipped: true,
  },
  {
    page: 8.1,
    title: 'Fit the middle connectors',
    description:
      'Turn the rails upright. Drop a connector into each joint and screw it to both rail ends, two screws per rail. Manual step 11.',
    items: [
      item('MCP-03', 'Middle Connector Part (T)', 'X2'),
      item('SH-M8-35', 'Hex Screw M8x35mm (AD)', 'X8'),
      item('WL-M8', 'Washer (Lock) (AJ)', 'X8'),
    ],
    phaseLabels: {
      [Phase.Main]: 'Drop in the connectors',
      [Phase.Washers]: 'Add the lock washers',
    },
    viewDirection: [-0.6, 0.8, 0.8],
  },
  {
    page: 8.2,
    title: 'Attach the side rails to the seat frame',
    description:
      'Get a helper. Move both side rails to the seat frame and bolt their brackets to the front cross profile. Manual step 12.',
    items: [item('SF-M8-16', FLAT_16, 'X4'), item('NS-M8', NUT, 'X4')],
    quote: { text: 'the TRAK RACER plate side needs to face outward.', page: 8 },
    phaseLabels: { ...SLIDE_NUTS, [Phase.Dock]: 'Move the side rails into place' },
    viewDirection: [-0.8, 0.8, 0.6],
  },
  {
    page: 8.3,
    title: 'Close the rear corners',
    description:
      'Drop a tall bracket into each rear corner. Screw it to the end of the side rail and the end of the rear profile. Manual step 13.',
    items: [item('CB-120', TALL_BRACKET, 'X2'), item('SF-M8-20', FLAT_20, 'X8')],
    phaseLabels: { [Phase.Main]: 'Drop in the corner brackets' },
    viewDirection: [-0.9, 0.6, 0.7],
  },
  {
    page: 9.1,
    title: 'Put brackets on the uprights',
    description:
      'Bolt a tall bracket to both narrow sides of each upright, level with the lower end. Manual step 14.',
    items: [
      item('AP-40120-780-A', 'Aluminum Profile (F)', 'X2'),
      item('CB-120', TALL_BRACKET, 'X4'),
      item('SF-M8-16', FLAT_16, 'X8'),
      item('NS-M8', NUT, 'X8'),
    ],
    phaseLabels: SLIDE_NUTS,
    viewDirection: [-0.6, 0.4, 0.9],
    isFocused: true,
  },
  {
    page: 9.2,
    title: 'Mount the uprights',
    description:
      'Get a helper. Hold each upright against the outside of its front rail and bolt both brackets to the rail. Manual step 15.',
    items: [item('SF-M8-16', FLAT_16, 'X8'), item('NS-M8', NUT, 'X8')],
    phaseLabels: { ...SLIDE_NUTS, [Phase.Dock]: 'Move the uprights to the rails' },
    viewDirection: [0.7, 0.6, 0.9],
  },
  {
    page: 9.3,
    title: 'Put the outer plates on the wheel arms',
    description:
      'Screw a slotted plate to one end of each 180 mm profile. The front logo plate from manual step 16 comes last in this guide, because the pedals slide in first. Manual step 17.',
    items: [
      item('TR-40120-180', 'Aluminum Profile (U)', 'X2'),
      item('PIO', 'Outer Installation Plate (W)', 'X2'),
      item('SF-M8-20', 'Screw (Flat) M8x20mm (BA)', 'X6'),
    ],
    viewDirection: [-0.8, 0.4, 0.8],
    isFocused: true,
  },
  {
    page: 10.1,
    title: 'Put the inner plates on the wheel arms',
    description: 'Screw a mounting plate to the free end of each arm. Manual step 18.',
    items: [
      item('PMM', 'Middle Mounting Plate (X), a pair', 'X1'),
      item('SF-M8-20', 'Screw (Flat) M8x20mm (BA)', 'X6'),
    ],
    viewDirection: [-0.8, 0.4, 0.8],
  },
  {
    page: 10.2,
    title: 'Hang the spacers on the inner plates',
    description:
      'Push two screws through each inner plate from the arm side and thread the spacer on. Manual step 19.',
    items: [
      item('PM', 'Mounting Plate (V)', 'X2'),
      item('SH-M8-25', 'Hex Screw M8x25mm (BB)', 'X4'),
    ],
    quote: {
      text: 'Thread screws just enough to hold PM in place so screws do not protrude past PM plate.',
      page: 10,
    },
    phaseLabels: { [Phase.Main]: 'Position the spacers' },
    viewDirection: [-0.8, 0.4, 0.8],
  },
  {
    page: 10.3,
    title: 'Mount the left wheel arm',
    description:
      'Bolt the slotted plate to the inner face of the left upright with four screws. Manual step 20.',
    items: [
      item('WL-M8', 'Washer (Lock) (BC)', 'X4'),
      item('WF-M8-20', 'Washer (Flat) (BD)', 'X4'),
      item('SH-M8-25', 'Hex Screw M8x25mm (BB)', 'X4'),
      item('NS-M8', 'Ball Bearing Nut (BE)', 'X4'),
    ],
    quote: POSITION_LATER,
    phaseLabels: { ...SLIDE_NUTS, [Phase.Dock]: 'Move the arm to the upright' },
    viewDirection: [-0.7, 0.5, 0.9],
  },
  {
    page: 10.4,
    title: 'Mount the right wheel arm',
    description: 'Do the same on the right upright. Manual step 21.',
    items: [
      item('WL-M8', 'Washer (Lock) (BC)', 'X4'),
      item('WF-M8-20', 'Washer (Flat) (BD)', 'X4'),
      item('SH-M8-25', 'Hex Screw M8x25mm (BB)', 'X4'),
      item('NS-M8', 'Ball Bearing Nut (BE)', 'X4'),
    ],
    quote: POSITION_LATER,
    phaseLabels: { ...SLIDE_NUTS, [Phase.Dock]: 'Move the arm to the upright' },
    viewDirection: [-0.7, 0.5, -0.9],
  },
  {
    page: 11.1,
    title: 'Press on the end caps, then tighten',
    description:
      'Cap both ends of the seat rails and the tops of the uprights. Then tighten every bolt you left loose, in the order you fitted them. Manual steps 22 and 23.',
    items: [
      item('EC-40', 'End Cap 40x40 mm (K)', 'X4'),
      item('EC-120', 'End Cap 40x120mm (L)', 'X2'),
    ],
    viewDirection: [-0.7, 0.7, 0.8],
  },
  {
    page: 11.2,
    title: 'Cut and fit the red strips',
    description:
      'Measure each open slot, cut the strip with scissors and press it in. The strips cover the outer slots of the side rails and seat rails. Leave gaps where the brackets sit. Manual step 24.',
    items: [item('PS-6040', 'Red Profile Strip 6040mm (R)', 'X1')],
    phaseLabels: { [Phase.Main]: 'Press in the strips' },
    viewDirection: [-0.7, 0.7, 0.8],
  },
  {
    page: 13.1,
    title: 'Build the pedal plate sides',
    description:
      'Screw an angled connector to each side mount. This guide uses option 1, with the plate above the rails. The manual draws it upside down. Pedal step 02a.',
    items: [
      item('TR80-PPC', 'Pedal Plate Connector (A)', 'X2'),
      item('TR80-PPSM', 'Pedal Plate Side Mount (B)', 'X2'),
      item('SF-M8-25', 'Screw (Flat) M8x25mm (AC)', 'X4'),
      item('NF-M8', 'Flange Nut (AD)', 'X4'),
    ],
    phaseLabels: {
      [Phase.Main]: 'Position the side mounts',
      [Phase.LockNuts]: 'Tighten the flange nuts',
    },
    viewDirection: [0.7, 0.5, 0.8],
    isFocused: true,
  },
  {
    page: 13.2,
    title: 'Screw the pedal plate to its sides',
    description: 'Use five screws and five flange nuts per side. Pedal step 03a.',
    items: [
      item('TR80-PP', 'Pedal Plate (C)', 'X1'),
      item('SF-M8-20', 'Screw (Flat) M8x20mm (AB)', 'X10'),
      item('NF-M8', 'Flange Nut (AD)', 'X10'),
    ],
    phaseLabels: {
      [Phase.Main]: 'Place the pedal plate',
      [Phase.LockNuts]: 'Tighten the flange nuts',
    },
    viewDirection: [0.7, 0.6, 0.8],
  },
  {
    page: 14.1,
    title: 'Fit the pedal handles',
    description:
      'Push two handles through the slots on each side and thread the nuts on loosely from the outside. Pedal step 04a.',
    items: [
      item('WL-M8', 'Lock Washer (AE)', 'X4'),
      item('WF-M8-20', 'Washer (Flat) (AF)', 'X4'),
      item('OHK-M8-25', 'Offset Hex Key (AH)', 'X4'),
      item('NS-M8', NUT, 'X4'),
    ],
    phaseLabels: {
      [Phase.Bolts]: 'Insert the handles',
      [Phase.LastSlotNuts]: 'Thread on the slot-nuts',
    },
    viewDirection: [1, 0.05, 0.4],
  },
  {
    page: 14.2,
    title: 'Slide in the pedal plate',
    description:
      'Guide the four nuts into the inner slots of the front rails and push the plate in. Set its angle and tighten the handles. Pedal steps 05a and 06a.',
    items: [],
    quote: { text: 'Adjust position after pedal and seat installation.', page: 14 },
    phaseLabels: { [Phase.Dock]: 'Slide in the pedal plate' },
    viewDirection: [0.8, 0.6, 0.8],
  },
  {
    page: 14.3,
    title: 'Fit the front logo plate',
    description:
      'Screw the plate to the ends of the front rails. Then tighten all the screws. Pedal step 07a.',
    items: [
      item('FLP', 'Front Logo Plate (P)', 'X1'),
      item('SF-M8-20', FLAT_20, 'X4'),
    ],
    phaseLabels: { [Phase.Main]: 'Position the logo plate' },
    viewDirection: [0.9, 0.6, 0.7],
  },
]
