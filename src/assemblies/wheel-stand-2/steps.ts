import { item } from '../item'
import { Phase } from '../phases'
import type { Step } from '../types'

const shortBolts = (quantity: string) => [
  item('M8 x 16', 'M8 16mm Bolts', quantity),
  item('M8 washer', 'M8 Washers', quantity),
]
const longBolts = [
  item('M8 x 55', 'M8 55mm Bolts', '2x'),
  item('M8 washer', 'M8 Washers', '2x'),
  item('M8 nut', 'M8 Nuts', '2x'),
]

export const steps: Step[] = [
  {
    page: 5,
    title: 'Get your tools and count the parts',
    description:
      'Both Allen keys are in the box. Check your parts against this page. The M6 bolts, nuts and washers are for your wheelbase, pedals and shifter.',
    items: [
      { label: 'M6 Allen Key', quantity: '1x' },
      { label: 'M8 Allen Key', quantity: '1x' },
    ],
    itemsTitle: 'Tools',
    viewDirection: [-0.7, 0.6, 0.9],
    isFinished: true,
  },
  {
    page: 6.1,
    title: 'Unfold the stand',
    description:
      'Loosen the two knobs at the pivot, swing the rear legs out, then tighten the knobs. Manual step 1.',
    items: [],
    quote: { text: 'Pinch Point Hazard, keep hands clear of the pivot area.', page: 6 },
    phaseLabels: { [Phase.Dock]: 'Swing the rear legs out' },
    viewDirection: [0.6, 0.5, -1],
  },
  {
    page: 6.2,
    title: 'Lay down the pedal frame',
    description:
      'Cut the plastic ties and lower the pedal frame. Screw its knob back in at the front. Manual step 2.',
    items: [item('Knob 16', 'M8 16mm Knob', '1x')],
    quote: { text: 'Be careful with fingers not getting pinched.', page: 6 },
    phaseLabels: {
      [Phase.Dock]: 'Lower the pedal frame',
      [Phase.Bolts]: 'Tighten the knob',
    },
    viewDirection: [0.45, 0.7, -1],
  },
  {
    page: 7.1,
    title: 'Put the brackets on the pedal plate',
    description:
      'Line up the back holes of the plate and the brackets, then bolt them together. The raised lip is the back. Manual step 3.',
    items: [
      item('Pedal plate', 'Pedal Plate', '1x'),
      item('Pedal bracket', 'Pedal Plate Brackets', '2x'),
      ...shortBolts('2x'),
    ],
    viewDirection: [-0.7, 0.7, -0.8],
  },
  {
    page: 7.2,
    title: 'Set the pedal plate angle',
    description:
      'Tilt the plate to the angle you like and bolt it through the front slots. Manual step 4.',
    items: shortBolts('2x'),
    viewDirection: [-0.4, 0.5, -1],
  },
  {
    page: 8.1,
    title: 'Set the pedal plate on its frame',
    description:
      'Rest the brackets on the pedal frame. Line up their long slots with the threaded inserts. Manual step 5.',
    items: [],
    phaseLabels: { [Phase.Dock]: 'Move the pedal plate into place' },
    viewDirection: [0.5, 0.65, -1],
  },
  {
    page: 8.2,
    title: 'Lock the pedal plate',
    description:
      'Slide the plate to the distance you like, then screw two knobs into each side. Manual step 6.',
    items: [item('Knob 16', 'M8 16mm Knob', '4x')],
    phaseLabels: { [Phase.Bolts]: 'Tighten the knobs' },
    viewDirection: [0.35, 0.45, -1],
  },
  {
    page: 9.1,
    title: 'Mount the wheel plate',
    description:
      'Line up the front hole on each side with the post and bolt through. The angled edge faces the pedals. Leave the nuts loose until the next step. Manual step 7.',
    items: [item('Wheel plate', 'Wheel Deck', '1x'), ...longBolts],
    phaseLabels: {
      [Phase.Main]: 'Lower the wheel plate into place',
      [Phase.LockNuts]: 'Put on the flange nuts',
    },
    viewDirection: [0.6, 0.5, -1],
  },
  {
    page: 9.2,
    title: 'Set the wheel plate angle',
    description:
      'Tilt the plate to the angle you like. Bolt it through the curved slot on each side, then tighten all four nuts. Manual step 8.',
    items: longBolts,
    phaseLabels: { [Phase.LockNuts]: 'Tighten the flange nuts' },
    viewDirection: [0.4, 0.3, -1],
  },
  {
    page: 10.1,
    title: 'Set the height',
    description:
      'Take out the bolts that come fitted in the posts, two on each side. Slide both posts to the same height and put the bolts back. Manual step 9.',
    items: shortBolts('4x'),
    viewDirection: [-1, 0.35, -0.5],
  },
  {
    page: 10.2,
    title: 'Join the shifter arm',
    description:
      'Slide the shifter arm into the mounting arm. Put two bolts in from each side. Manual step 10.',
    items: [
      item('Shifter mount', 'Shifter Mounting Arm', '1x'),
      item('Shifter arm', 'Shifter Arm', '1x'),
      ...shortBolts('4x'),
    ],
    phaseLabels: { [Phase.Main]: 'Slide the arms together' },
    viewDirection: [0.3, 0.6, -1],
  },
  {
    page: 11.1,
    title: 'Mount the shifter plate',
    description:
      'Lower the plate over the arm, bolt through the slots and put the nuts on under the plate. Manual step 11.',
    items: [item('Shifter plate', 'Shifter Plate', '1x'), ...longBolts],
    phaseLabels: {
      [Phase.Main]: 'Lower the shifter plate',
      [Phase.LockNuts]: 'Tighten the flange nuts',
    },
    viewDirection: [0.7, 0.6, -1],
  },
  {
    page: 11.2,
    title: 'Mount the handbrake plate',
    description:
      'Bolt it to the outer side of the shifter plate from the inside. The guide shows it flat. For an angled plate, use the other hole. Manual step 12.',
    items: [item('Handbrake plate', 'Hand Brake Plate', '1x'), ...shortBolts('2x')],
    phaseLabels: { [Phase.Main]: 'Position the handbrake plate' },
    viewDirection: [-0.6, 0.6, -1],
  },
  {
    page: 12.1,
    title: 'Mount the shifter arm',
    description:
      'Hold the arm against the post at the height you like and bolt it from the seat side. The manual draws it on the left. Manual step 13.',
    items: shortBolts('2x'),
    phaseLabels: { [Phase.Dock]: 'Move the shifter arm to the post' },
    viewDirection: [0.4, 0.1, -1],
    hasCloseUpFromBelow: true,
  },
  {
    page: 12.2,
    title: 'Screw in the feet',
    description:
      'Turn the stand over with help. Screw a foot into each corner, clockwise. Manual step 14.',
    items: [item('Foot', 'Feet', '4x')],
    phaseLabels: { [Phase.Main]: 'Screw in the feet' },
    viewDirection: [-0.7, 0.6, 0.9],
    isFlipped: true,
  },
  {
    page: 13.1,
    title: 'Build the chair cradle',
    description: 'Bolt a bracket to each end of the cradle. Manual step 15.',
    items: [
      item('Cradle', 'Gaming Chair Cradle', '1x'),
      item('Cradle bracket', 'Cradle Brackets', '2x'),
      ...shortBolts('2x'),
    ],
    viewDirection: [0.6, 0.6, -0.9],
  },
  {
    page: 13.2,
    title: 'Mount the chair cradle',
    description:
      'Bolt the cradle brackets to the lower holes in the rear legs. The box list counts 14 M8 x 16 bolts, but the steps up to here use 16. Contact the maker if you run short. Manual step 16.',
    items: shortBolts('2x'),
    phaseLabels: { [Phase.Dock]: 'Move the cradle to the stand' },
    viewDirection: [-0.9, 0.6, -0.8],
  },
  {
    page: 14,
    title: 'Park your chair and fit your gear',
    description:
      'Put two chair wheels or feet in the cradle. To store the stand, fold the cradle up as on this page, then the stand as on page 15. Tighten every knob before you lift it.',
    items: [],
    viewDirection: [-0.7, 0.6, 0.9],
    isFinished: true,
  },
]
