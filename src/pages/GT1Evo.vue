<script lang="ts">
import partNumbers from '../assets/gt1-evo/parts.json'
import { boxPart, defineGuide, item, Phase } from '../engine/guide'

const BOLT = 'M8 X 16'
const WASHER = 'Washer M8'
const SLOT_NUT = 'Slot-Nut M8'
const BRACKET = 'Corner Bracket'
const BRACKET_CAP = 'Corner Bracket Cap'
const BREAK_TABS_QUOTE = {
  text: 'Place a flathead screwdriver behind the tab and tilt upwards.',
  page: 2,
}

export const guide = defineGuide({
  id: 'gt1-evo',
  /** Title in search results. */
  title: 'Sim-Lab GT1-EVO manual: assembly instructions in 3D',
  /** What goes wrong with this Manual, for search results and the first Step. */
  problem:
    '70 slot-nuts, 28 brackets and one flat drawing per step. Which goes where? Watch every GT1-EVO part move into place in 3D, next to the manual page.',
  files: import.meta.glob<string>('../assets/gt1-evo/*.{webp,gif,pdf}', {
    eager: true,
    query: '?url',
    import: 'default',
  }),
  partNumbers,
  loadModel: async () => (await import('../models/gt1-evo')).buildModel(),
  flipAxisHeight: 40,
  finishes: { profile: /^A[1-6]$/, cap: /^(A1[234]|B1)$/, plate: /^A([789]|1[01])$/ },
  seatRailPages: [7, 8],
  box: {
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
  },
  steps: [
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
  ],
})
</script>

<script setup lang="ts">
import BoxChecklist from '../components/BoxChecklist.vue'
import BuildStage from '../components/BuildStage.vue'
import GuideLayout from '../components/GuideLayout.vue'
import ManualPage from '../components/ManualPage.vue'
import StepPanel from '../components/StepPanel.vue'

defineProps<{ stepNumber: number }>()
</script>

<template>
  <GuideLayout :guide="guide" :step-number="stepNumber">
    <template #stage="{ state }">
      <BuildStage :state="state" />
      <BoxChecklist v-if="stepNumber === 1 && state.view === 'step'" :state="state" />
      <ManualPage v-if="state.view === 'manual'" :state="state" />
    </template>
    <template #panel="{ state }">
      <StepPanel :state="state">
        <picture>
          <source :srcset="guide.pictures.cover" media="(prefers-reduced-motion: reduce)" />
          <img
            :src="guide.pictures.build"
            alt="Sim-Lab GT1-EVO assembly, from the first part to the finished build"
            width="640"
            height="480"
            loading="lazy"
          />
        </picture>
      </StepPanel>
    </template>
  </GuideLayout>
</template>
