import { Phase } from '../phases'
import type { Step, StepItem } from '../types'

const BOLT = 'M8 X 16'
const WASHER = 'Washer M8'
const SLOT_NUT = 'Slot-Nut M8'
const BRACKET = 'Corner Bracket'
const BRACKET_CAP = 'Corner Bracket Cap'
const BREAK_TABS_QUOTE = {
  text: 'Place a flathead screwdriver behind the tab and tilt upwards.',
  page: 2,
}

const item = (partNumber: string, label: string, quantity: string): StepItem => ({
  partNumber,
  label,
  quantity,
})

export const steps: Step[] = [
  {
    page: 2,
    title: 'Get your tools and count the parts',
    description:
      'Get hex keys, a 13 mm spanner, a flathead screwdriver, a rubber mallet and a tape measure. Check your parts against page 22.',
    items: [
      { label: 'Hex key', quantity: '5/6MM' },
      { label: 'Spanner', quantity: '13MM' },
    ],
    itemsTitle: 'Tool sizes',
    viewDirection: [-0.6, 0.6, 0.9],
    isFinished: true,
  },
  {
    page: 3,
    title: 'Load slot-nuts into the long rails',
    description:
      'Tilt four slot-nuts into the inner face of each long rail: two near the seat end and two further along. The cross-bars will bolt to them.',
    items: [item('A1', '1350MM', '1X'), item('A28', SLOT_NUT, '4X')],
    buildTwice: true,
    viewDirection: [-0.7, 0.7, 0.6],
  },
  {
    page: 4,
    title: 'Put corner brackets on two cross-bars',
    description:
      'Bolt two stacked brackets at each end of the bar, all on the same face. Make two of these.',
    items: [
      item('A3', '500MM', '1X'),
      item('A11', BRACKET, '4X'),
      item('A17', BOLT, '4X'),
      item('A22', WASHER, '4X'),
      item('A28', SLOT_NUT, '4X'),
    ],
    buildTwice: true,
    viewDirection: [0.8, 1, 0.22],
    isFocused: true,
  },
  {
    page: 5,
    title: 'Join the rails into a base',
    description:
      'Fit the cross-bars between the rails, brackets facing each other. One is flush with the seat end. The other ends 500 mm from it.',
    items: [item('A17', BOLT, '8X'), item('A22', WASHER, '8X')],
    dimension: { from: [0, 0, 330], to: [500, 0, 330], label: '500MM or 20"' },
    phaseLabels: { [Phase.Dock]: 'Lower the cross-bars into place' },
    viewDirection: [-0.6, 0.9, 0.8],
  },
  {
    page: 6,
    title: 'Flip the base and add the feet',
    description:
      'Turn the frame upside down. Bolt a foot 100 mm in from each rail end, then press on the rail end-caps and bracket caps.',
    items: [
      item('A13', 'Profile 80x40 End-Cap', '4X'),
      item('A12', BRACKET_CAP, '8X'),
      item('B1', 'Rubber Foot', '4X'),
      item('B2', 'M8 X 20', '4X'),
      item('B3', SLOT_NUT, '4X'),
    ],
    dimension: { from: [0, 0, -330], to: [100, 0, -330], label: '100MM or 4"' },
    phaseLabels: {
      [Phase.Main]: 'Place the rubber feet',
      [Phase.Bolts]: 'Bolt the feet down',
    },
    viewDirection: [-0.6, 0.7, 0.8],
    isFlipped: true,
  },
  {
    page: 7,
    title: 'Prepare the two seat rails',
    description:
      'The asterisk means tabs must come off these brackets first. Pry away from yourself. Then bolt one bracket near each end, on the same face.',
    items: [
      item('A6', '500MM', '1X'),
      item('A11', 'Corner Bracket*', '2X'),
      item('A17', BOLT, '2X'),
      item('A22', WASHER, '2X'),
      item('A28', SLOT_NUT, '2X'),
    ],
    buildTwice: true,
    quote: BREAK_TABS_QUOTE,
    viewDirection: [-0.5, 0.6, -0.9],
    isFocused: true,
  },
  {
    page: 8,
    title: 'Mount the seat rails',
    description:
      'Turn the base back over. Set the seat rails on the cross-bars, brackets inward. Bolt and cap. The last step lists gaps per seat.',
    items: [
      item('A14', 'Profile 40X40 End-Cap', '4X'),
      item('A12', BRACKET_CAP, '4X'),
      item('A17', BOLT, '4X'),
      item('A22', WASHER, '4X'),
      item('A28', SLOT_NUT, '4X'),
    ],
    phaseLabels: { [Phase.Dock]: 'Lower the seat rails into place' },
    viewDirection: [-0.6, 0.8, 0.8],
  },
  {
    page: 9,
    title: 'Put brackets on the two uprights',
    description:
      'Bolt one bracket to each narrow side of the upright, level with its bottom end. Make two.',
    items: [
      item('A2', '580MM', '1X'),
      item('A11', BRACKET, '2X'),
      item('A17', BOLT, '2X'),
      item('A22', WASHER, '2X'),
      item('A28', SLOT_NUT, '2X'),
    ],
    buildTwice: true,
    viewDirection: [-0.6, 0.4, 0.9],
    isFocused: true,
  },
  {
    page: 10,
    title: 'Stand the uprights on the rails',
    description:
      'Bolt one upright to the top of each rail. Measure 430 mm from the pedal end of the rail to the front of the upright.',
    items: [
      item('A17', BOLT, '4X'),
      item('A22', WASHER, '4X'),
      item('A28', SLOT_NUT, '4X'),
    ],
    dimension: { from: [920, 95, 330], to: [1350, 95, 330], label: '430MM or 17"' },
    phaseLabels: { [Phase.Dock]: 'Lower the uprights into place' },
    viewDirection: [-0.4, 0.5, 1],
  },
  {
    page: 11,
    title: 'Cap the brackets and load more nuts',
    description:
      'Cap the four upright brackets. Put three slot-nuts in each inner face: two near the top, one low down for the pedal deck.',
    items: [item('A12', BRACKET_CAP, '4X'), item('A28', SLOT_NUT, '6X')],
    viewDirection: [-0.6, 0.5, 0.9],
  },
  {
    page: 12,
    title: 'Prepare the wheel beam',
    description:
      'Bolt two brackets to the wide face and two to the narrow edge underneath. The two on the narrow edge need their tabs broken off.',
    items: [
      item('A3', '500MM', '1X'),
      item('A11', BRACKET, '2X/2x*'),
      item('A17', BOLT, '4X'),
      item('A22', WASHER, '4X'),
      item('A28', SLOT_NUT, '4X'),
    ],
    quote: BREAK_TABS_QUOTE,
    viewDirection: [1, -0.15, 0.55],
    isFocused: true,
  },
  {
    page: 13,
    title: 'Lower the wheel beam between the uprights',
    description:
      'Drop the beam in from above until it is level with the upright tops. Bolt it to the nuts you loaded earlier.',
    items: [item('A17', BOLT, '4X'), item('A22', WASHER, '4X')],
    phaseLabels: { [Phase.Dock]: 'Lower the beam into place' },
    viewDirection: [0.8, 0.5, 0.8],
  },
  {
    page: 14,
    title: 'Cap the uprights and beam brackets',
    description:
      'Press an end-cap on top of each upright and a cap on each of the four beam brackets.',
    items: [item('A13', 'Profile 80x40 End-Cap', '2X'), item('A12', BRACKET_CAP, '4X')],
    viewDirection: [0.8, 0.5, 0.8],
  },
  {
    page: 15,
    title: 'Bolt the pivot plates to the wheel deck',
    description:
      'Put a pivot plate outside each arm. Bolts go in from outside, lock-nuts inside, washers on both sides. The curved slot sets the angle.',
    items: [
      item('A8', 'Wheel Deck', '1X'),
      item('A9', 'Wheel Deck Pivot Plate Left (A9)', '1X'),
      item('A10', 'Wheel Deck Pivot Plate Right (A10)', '1X'),
      item('A15', 'M8 X 25', '4X'),
      item('A22', WASHER, '8X'),
      item('A25', 'Lock-Nut M8', '4X'),
    ],
    phaseLabels: {
      [Phase.Main]: 'Hold the pivot plates in place',
      [Phase.Washers]: 'Add the outside washers',
      [Phase.Bolts]: 'Push the bolts through',
    },
    viewDirection: [-0.7, 0.5, 0.9],
    isFocused: true,
  },
  {
    page: 16,
    title: 'Hang the wheel deck on the beam',
    description: 'Bolt both pivot plates to the seat side of the beam, two bolts each.',
    items: [
      item('A17', BOLT, '4X'),
      item('A22', WASHER, '4X'),
      item('A28', SLOT_NUT, '4X'),
    ],
    phaseLabels: { [Phase.Dock]: 'Bring the wheel deck to the beam' },
    viewDirection: [-0.8, 0.55, 0.7],
  },
  {
    page: 17,
    title: 'Prepare the two pedal posts',
    description:
      'Cap the top of each short post and bolt one bracket to its narrow side, level with the bottom. Make two.',
    items: [
      item('A5', '200MM', '1X'),
      item('A13', 'Profile 80X40 End-Cap', '1X'),
      item('A11', BRACKET, '1X'),
      item('A17', BOLT, '1X'),
      item('A22', WASHER, '1X'),
      item('A28', SLOT_NUT, '1X'),
    ],
    buildTwice: true,
    viewDirection: [-0.8, 0.5, 0.7],
    isFocused: true,
  },
  {
    page: 18,
    title: 'Stand the posts at the pedal end',
    description:
      'Bolt a post to each rail, bracket facing the seat, then cap it. Add one slot-nut to each inner face for the pedal deck.',
    items: [
      item('A12', BRACKET_CAP, '2X'),
      item('A17', BOLT, '2X'),
      item('A22', WASHER, '2X'),
      item('A28', SLOT_NUT, '4X'),
    ],
    phaseLabels: { [Phase.Dock]: 'Lower the posts onto the rails' },
    viewDirection: [0.7, 0.6, 0.8],
  },
  {
    page: 19,
    title: 'Bolt in the pedal deck',
    description:
      'Hold the deck between uprights and posts, higher at the front. Bolt all four corners from inside. The slots adjust its position.',
    items: [
      item('A7', 'Pedal Deck', '1X'),
      item('A17', BOLT, '4X'),
      item('A22', WASHER, '4X'),
    ],
    phaseLabels: { [Phase.Main]: 'Slide in the pedal deck' },
    viewDirection: [-0.35, 0.75, 0.9],
    hasCloseUpFromBelow: true,
  },
  {
    page: 20,
    title: 'Prepare the shifter arm',
    description:
      'Cap one end. Bolt a bracket above and below the other. The drawing says P4, but the parts list on page 22 says A4.',
    items: [
      item('A4', '400MM', '1X'),
      item('A13', 'Profile 80X40 End-Cap', '1X'),
      item('A11', BRACKET, '2X'),
      item('A17', BOLT, '2X'),
      item('A22', WASHER, '2X'),
      item('A28', SLOT_NUT, '2X'),
    ],
    viewDirection: [-0.6, 0.4, 0.9],
    isFocused: true,
  },
  {
    page: 21,
    title: 'Mount the shifter arm',
    description:
      'Bolt the arm to the seat side of the right upright, then cap it. The manual gives no height, so set what suits your shifter.',
    items: [
      item('A12', BRACKET_CAP, '2X'),
      item('A17', BOLT, '2X'),
      item('A22', WASHER, '2X'),
      item('A28', SLOT_NUT, '2X'),
    ],
    phaseLabels: { [Phase.Dock]: 'Bring the arm to the upright' },
    viewDirection: [-0.5, 0.4, 1],
  },
  {
    page: 23,
    title: 'Set the seat gap and fit your gear',
    description:
      'Measure between the inner faces of the seat rails. Pedal holes are on pages 24 and 25, wheelbase holes on page 26.',
    items: [
      { label: 'Sim-Lab Speed 1', quantity: '380MM or 15"' },
      { label: 'Sim-Lab Speed 1 XXL', quantity: '440MM or 17.3"' },
      { label: 'Sim-Lab S1 Enduro', quantity: '440MM or 17.3"' },
      { label: 'Sim-Lab Speed 3', quantity: '370MM or 14.6"' },
      { label: 'Sparco Circuit II', quantity: '400MM or 15.7"' },
      { label: 'Sparco Grid', quantity: '400MM or 15.7"' },
      { label: 'Sparco Rev', quantity: '370MM or 14.6"' },
      { label: 'Sparco R100', quantity: '305MM or 12"' },
    ],
    dimension: { from: [250, 125, -190], to: [250, 125, 190], label: '380MM or 15"' },
    viewDirection: [-0.6, 0.75, 0.8],
    isFinished: true,
  },
]
