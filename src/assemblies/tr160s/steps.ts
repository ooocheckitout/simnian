import { item } from '../item'
import { Phase } from '../phases'
import { SLIDE_NUTS } from '../trak-racer/labels'
import type { Step } from '../types'

const NUT = 'M8 T-Nut'
const FLAT_16 = 'M8x16 Flat Hex Screws'
const FLAT_20 = 'M8x20 Flat Hex Screws'
const CAP_14 = 'M8x14 Cap Hex Screws'
const CAP_20 = 'M8x20 Cap Hex Screws'
const LOCK_WASHER = 'M8 Lock Washer'
const WIDE_WASHER = 'M8x20 Washer (Flat)'
const FOOT = 'Rubber Foot'
const TALL_BRACKET = 'Corner Bracket, 40x160'
const SMALL_BRACKET = 'Corner Bracket, 40x40'

export const steps: Step[] = [
  {
    page: 5,
    title: 'Get your tools and count the parts',
    description:
      'The two hex keys are in the box. Check your parts against pages 4 and 5. The guide also covers pedal option 1 (TR80-PBPL) and wheel mount option 1 (TR80-NWMA).',
    items: [{ label: 'Ball End Hex Key', quantity: '5mm, 6mm' }],
    itemsTitle: 'Included tools',
    viewDirection: [-0.7, 0.6, 0.9],
    isFinished: true,
  },
  {
    page: 9.1,
    title: 'Put corner brackets on the seat rails',
    description:
      'Bolt one bracket near each end of both 460 mm profiles, all on the inner sides. Manual step 1.',
    items: [
      item('TR-4040-460', 'Aluminum Profile', 'x2'),
      item('CB-40', SMALL_BRACKET, 'x4'),
      item('SF-M8-16', FLAT_16, 'x4'),
      item('NS-M8', NUT, 'x4'),
    ],
    phaseLabels: SLIDE_NUTS,
    viewDirection: [-0.8, 0.7, 0.5],
  },
  {
    page: 9.2,
    title: 'Join the seat sliders with the bar',
    description:
      'Press both sliders onto the bar, one on each side, and line up the slots. Manual step 2.',
    items: [item('SS-02', 'Seat Slider', 'x2'), item('SS-01', 'Seat Slider Bar', 'x1')],
    phaseLabels: { [Phase.Main]: 'Push the bar onto the sliders' },
    viewDirection: [-0.7, 0.7, 0.6],
    isFocused: true,
  },
  {
    page: 10.1,
    title: 'Set the sliders on the seat rails',
    description:
      'Slide a nut into both ends of each seat rail, then set the sliders on top. Manual step 3a.',
    items: [item('NS-M8', NUT, 'x4')],
    phaseLabels: { ...SLIDE_NUTS, [Phase.Dock]: 'Lower the sliders into place' },
    viewDirection: [-0.8, 0.7, 0.5],
  },
  {
    page: 10.2,
    title: 'Bolt down one end of the sliders',
    description:
      'Lift the bar and move the sliders until the mounting holes show. Line up the nuts and bolt both sides. Manual step 3b.',
    items: [item('SH-M8-14', CAP_14, 'x2'), item('WL-M8', LOCK_WASHER, 'x2')],
    quote: {
      text: 'install either SH-M8-14 or SH-M8-16 screws with WL-M8 washers on both sides.',
      page: 10,
    },
    phaseLabels: { [Phase.Washers]: 'Add the lock washers' },
    viewDirection: [0.8, 0.8, 0.5],
  },
  {
    page: 11,
    title: 'Bolt down the other end of the sliders',
    description:
      'Move the sliders the other way to show the other two holes, then bolt both sides. Manual step 3c.',
    items: [item('SH-M8-14', CAP_14, 'x2'), item('WL-M8', LOCK_WASHER, 'x2')],
    phaseLabels: { [Phase.Washers]: 'Add the lock washers' },
    viewDirection: [-0.8, 0.8, 0.5],
  },
  {
    page: 12.1,
    title: 'Load nuts into the cross profiles',
    description:
      'Slide two nuts into the top slot of both 580 mm profiles, one from each end. Page 4 lists the rear profile as TR-16040-500-R, 500 mm, but this step uses 580 mm. Manual step 4.',
    items: [
      item('TR-16040-580', 'Aluminum Profile', 'x1'),
      item('TR-16040-580-R', 'Chassis Rear End', 'x1'),
      item('NS-M8', NUT, 'x4'),
    ],
    phaseLabels: SLIDE_NUTS,
    viewDirection: [-0.8, 0.8, 0.5],
  },
  {
    page: 12.2,
    title: 'Mount the seat rails on the cross profiles',
    description:
      'Place the seat rails 78 mm from the profile ends. Line up the nuts and bolt the brackets from above. Manual step 5.',
    items: [item('SF-M8-16', FLAT_16, 'x4')],
    dimension: { from: [-40, 162, 212], to: [-40, 162, 290], label: '78.00 mm' },
    phaseLabels: { [Phase.Dock]: 'Bring the profiles and rails together' },
    viewDirection: [-0.8, 0.8, 0.5],
  },
  {
    page: 13.1,
    title: 'Put corner brackets on the rear side rails',
    description:
      'Bolt two brackets, one above the other, to the inner face of each 500 mm profile. Manual step 6.',
    items: [
      item('TR-16040-500', 'Aluminum Profile', 'x2'),
      item('SF-M8-16', FLAT_16, 'x4'),
      item('NS-M8', NUT, 'x4'),
      item('CB-40', SMALL_BRACKET, 'x4'),
    ],
    phaseLabels: SLIDE_NUTS,
    viewDirection: [-0.6, 0.8, 0.8],
    isFocused: true,
  },
  {
    page: 13.2,
    title: 'Add a foot to each rear side rail',
    description:
      'Turn the rails upside down and bolt a foot near the rear end of each. For the optional stabilizing feet, follow page 60 instead. Manual step 7.',
    items: [
      item('SH-M8-20', CAP_20, 'x2'),
      item('NS-M8', NUT, 'x2'),
      item('FR-01', FOOT, 'x2'),
      item('WF-M8-20', WIDE_WASHER, 'x2'),
    ],
    phaseLabels: { ...SLIDE_NUTS, [Phase.Main]: 'Place the rubber feet' },
    viewDirection: [-0.7, 0.8, 0.7],
    isFlipped: true,
  },
  {
    page: 14.1,
    title: 'Add two feet to each front side rail',
    description: 'Bolt a foot near both ends of each 780 mm profile. Manual step 8.',
    items: [
      item('TR-16040-780', 'Aluminum Profile', 'x2'),
      item('SH-M8-20', CAP_20, 'x4'),
      item('NS-M8', NUT, 'x4'),
      item('FR-01', FOOT, 'x4'),
      item('WF-M8-16', 'Washer (Flat)', 'x4'),
    ],
    phaseLabels: { ...SLIDE_NUTS, [Phase.Main]: 'Place the rubber feet' },
    viewDirection: [-0.6, 0.8, 0.8],
    isFlipped: true,
  },
  {
    page: 14.2,
    title: 'Join the side rails with the middle connectors',
    description:
      'Screw a connector between each rear and front rail, two screws per rail. The front rail sits further inward. Manual step 9.',
    items: [
      item('BCH', 'Middle Connector Part', 'x2'),
      item('SH-M8-35', 'M8x35 Cap Hex Screws', 'x8'),
      item('WL-M8', LOCK_WASHER, 'x8'),
    ],
    phaseLabels: {
      [Phase.Main]: 'Position the connectors',
      [Phase.Washers]: 'Add the lock washers',
    },
    viewDirection: [-0.6, 0.8, 0.8],
    isFlipped: true,
  },
  {
    page: 15.1,
    title: 'Bolt plates across the joints',
    description:
      'Keep the rails upside down. Put four nuts beside each joint and bolt on the curved plates. Manual step 10.',
    items: [
      item('MC-S', 'Middle Connector Plate', 'x2'),
      item('SF-M8-16', FLAT_16, 'x8'),
      item('NS-M8', NUT, 'x8'),
    ],
    phaseLabels: { [Phase.Main]: 'Place the connector plates' },
    viewDirection: [-0.4, 0.8, 0.9],
    isFlipped: true,
  },
  {
    page: 15.2,
    title: 'Attach the side rails to the seat frame',
    description:
      'Get a helper. Turn the side rails upright, move them to the seat frame and bolt their brackets to the front cross profile. Manual step 11.',
    items: [item('SF-M8-16', FLAT_16, 'x4'), item('NS-M8', NUT, 'x4')],
    phaseLabels: { ...SLIDE_NUTS, [Phase.Dock]: 'Move the side rails into place' },
    viewDirection: [-0.8, 0.8, 0.6],
  },
  {
    page: 16.1,
    title: 'Close the rear corners',
    description:
      'Place a tall bracket in each rear corner. Screw it to the end of the side rail and the end of the rear profile. Manual step 12.',
    items: [item('BC-160', TALL_BRACKET, 'x2'), item('SF-M8-20', FLAT_20, 'x8')],
    phaseLabels: { [Phase.Main]: 'Position the corner brackets' },
    viewDirection: [-0.9, 0.6, 0.7],
  },
  {
    page: 16.2,
    title: 'Put brackets on the uprights',
    description:
      'Bolt a tall bracket to both narrow sides of each upright, level with the lower end. Manual step 13.',
    items: [
      item('TR-12040-780', 'Aluminum Profile', 'x2'),
      item('BC-160', TALL_BRACKET, 'x4'),
      item('SF-M8-16', FLAT_16, 'x8'),
      item('NS-M8', NUT, 'x8'),
    ],
    phaseLabels: SLIDE_NUTS,
    viewDirection: [-0.6, 0.4, 0.9],
    isFocused: true,
  },
  {
    page: 17,
    title: 'Mount the uprights',
    description:
      'Get a helper. Hold each upright against the outside of its front rail and bolt both brackets to the rail. Manual step 14.',
    items: [item('SF-M8-16', FLAT_16, 'x8'), item('NS-M8', NUT, 'x8')],
    phaseLabels: { ...SLIDE_NUTS, [Phase.Dock]: 'Move the uprights to the rails' },
    viewDirection: [0.7, 0.6, 0.9],
  },
  {
    page: 19.1,
    title: 'Build the pedal plate sides',
    description:
      'Screw an angled bracket to each side plate. For pedal options 2 and 3, follow pages 23 to 32 instead. Pedal option 1, step 1.',
    items: [
      item('SF-M8-20', 'Screw (Flat)', 'x8'),
      item('NF-M8', 'Flange Nut, M8', 'x8'),
      item('PP-NP-LB', 'Corner Bracket', 'x2'),
      item('PP-NP', 'Feet Plate', 'x2'),
    ],
    phaseLabels: {
      [Phase.Main]: 'Position the side plates',
      [Phase.LockNuts]: 'Tighten the flange nuts',
    },
    viewDirection: [0.7, 0.6, 0.8],
    isFocused: true,
  },
  {
    page: 19.2,
    title: 'Screw the pedal plate to its sides',
    description:
      'Push the screws up through the plate, five per side, and add the flange nuts. Pedal option 1, step 2.',
    items: [
      item('SF-M8-20', 'Screw (Flat)', 'x10'),
      item('NF-M8', 'Flange Nut, M8', 'x10'),
      item('PP-80-TP', 'Plate', 'x1'),
    ],
    phaseLabels: {
      [Phase.Main]: 'Place the pedal plate',
      [Phase.LockNuts]: 'Tighten the flange nuts',
    },
    viewDirection: [0.7, 0.6, 0.8],
  },
  {
    page: 20,
    title: 'Fit the pedal handles',
    description:
      'Push two handles through the slots on each side and thread the nuts on loosely from the outside. Pedal option 1, step 3.',
    items: [
      item('SL-M8-25', 'Handle Screw', 'x4'),
      item('NS-M8', 'Ball Bearing Nut, M8', 'x4'),
      item('WF-M8-20', 'Washer (Flat)', 'x4'),
      item('WL-M8', 'Washer (Lock), M8', 'x4'),
    ],
    phaseLabels: {
      [Phase.Bolts]: 'Insert the handles',
      [Phase.LastSlotNuts]: 'Thread on the slot-nuts',
    },
    viewDirection: [0.7, 0.6, 0.8],
  },
  {
    page: 21,
    title: 'Slide in the pedal plate',
    description:
      'Guide the nuts into the inner slots of the front rails and push the plate in. This guide uses the lower mount, 4b. Page 20 shows the upper mount, 4a. Set the angle and tighten the handles.',
    items: [],
    quote: { text: 'Adjust position after pedal and seat installation.', page: 22 },
    phaseLabels: { [Phase.Dock]: 'Slide in the pedal plate' },
    viewDirection: [0.8, 0.7, 0.8],
  },
  {
    page: 22,
    title: 'Fit the front logo plate',
    description: 'Screw the plate to the ends of the front rails. Pedal option 1, step 6.',
    items: [item('SF-M8-16', FLAT_16, 'x4'), item('FLP', 'Front Logo Plate', 'x1')],
    phaseLabels: { [Phase.Main]: 'Position the logo plate' },
    viewDirection: [0.9, 0.6, 0.7],
  },
  {
    page: 34.1,
    title: 'Put the outer plates on the wheel arms',
    description:
      'Screw a slotted plate to one end of each 180 mm profile. For wheel mount options 2 to 4, follow pages 37 to 48 instead. Wheel mount option 1, step 1.',
    items: [
      item('TR-12040-180', 'Aluminum Profile', 'x2'),
      item('SF-M8-20', 'Screw (Flat)', 'x6'),
      item('WM-TR1-PP', 'Wheel Mount Plate', 'x2'),
    ],
    viewDirection: [-0.8, 0.4, 0.8],
    isFocused: true,
  },
  {
    page: 34.2,
    title: 'Put the inner plates on the wheel arms',
    description:
      'Screw a mounting plate to the free end of each arm. Wheel mount option 1, step 2.',
    items: [
      item('SF-M8-20', 'Screw (Flat)', 'x6'),
      item('WM-TR1-WP', 'Wheel Mount Plate 2', 'x2'),
    ],
    viewDirection: [-0.8, 0.4, 0.8],
  },
  {
    page: 35.1,
    title: 'Hang the spacers on the inner plates',
    description:
      'Push two screws through each inner plate from the arm side and thread the spacer on. Wheel mount option 1, step 3.',
    items: [
      item('SH-M8-25', 'Hex Screw', 'x4'),
      item('WM-TR1-FN', 'Wheel Mount Side', 'x2'),
    ],
    quote: {
      text: 'Thread screws just enough to hold WM-TR1-FN in place so screws do not protrude past WM-TR1-FN plate.',
      page: 35,
    },
    phaseLabels: { [Phase.Main]: 'Position the spacers' },
    viewDirection: [-0.8, 0.4, 0.8],
  },
  {
    page: 35.2,
    title: 'Mount the wheel arms',
    description:
      'Get a helper. Bolt each slotted plate to the inner face of its upright with four screws. Page 36 shows a wheelbase in place. Wheel mount option 1, step 4.',
    items: [
      item('SH-M8-25', 'Hex Screw', 'x8'),
      item('WF-M8-20', 'Washer (Flat)', 'x8'),
      item('WL-M8', 'Washer (Lock), M8', 'x8'),
      item('NS-M8', 'Ball Bearing Nut', 'x8'),
    ],
    quote: { text: 'Adjust position after wheelbase and seat installation', page: 35 },
    phaseLabels: { ...SLIDE_NUTS, [Phase.Dock]: 'Move the arms to the uprights' },
    viewDirection: [-0.8, 0.5, 0.7],
  },
  {
    page: 53.1,
    title: 'Press on the end caps',
    description:
      'Cap both ends of the seat rails and the tops of the uprights. The drawing also shows the optional shifter mount from pages 49 to 59. Page 53, step 7.',
    items: [item('EC-40', 'End Cap, 40x40', 'x4'), item('EC-120', 'End Cap, 40x120', 'x2')],
    viewDirection: [-0.7, 0.7, 0.8],
  },
  {
    page: 53.2,
    title: 'Fit the red strips',
    description:
      'Press the strips into the outer slots of the side rails and seat rails. Cut them where a bracket is in the way. Page 53, step 8.',
    items: [
      item('PS-460-R', 'Red Profile Strip', 'x2'),
      item('PS-500-R', 'Red Profile Strip', 'x4'),
      item('PS-780-R', 'Red Profile Strip', 'x4'),
    ],
    phaseLabels: { [Phase.Main]: 'Press in the strips' },
    viewDirection: [-0.7, 0.7, 0.8],
  },
]
