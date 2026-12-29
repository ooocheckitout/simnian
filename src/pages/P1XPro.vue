<script lang="ts">
import partNumbers from '../assets/p1x-pro/parts.json'
import { boxPart, defineGuide, item, Phase } from '../engine/guide'

const SLOT_NUT = 'Slot-Nut M8'
const WASHER = 'Washer M8'
const THIN_WASHER = 'Washer M8 (DIN 988)'
const CAP_WASHER = 'Cap-Washer M8'
const SIDE_MOUNT_BRACKET = 'Side Mount Bracket'

export const guide = defineGuide({
  id: 'p1x-pro',
  /** Title in search results. */
  title: 'Sim-Lab P1X Pro manual: assembly instructions in 3D',
  /** What goes wrong with this Manual, for search results and the first Step. */
  problem:
    'Left or right? The P1X Pro has mirrored feet and angled plates that fit one side only. Watch each part go on the correct side in 3D, next to the manual page.',
  files: import.meta.glob<string>('../assets/p1x-pro/*.{webp,gif,pdf}', {
    eager: true,
    query: '?url',
    import: 'default',
  }),
  partNumbers,
  loadModel: async () => (await import('../models/p1x-pro')).buildModel(),
  flipAxisHeight: 80,
  finishes: {
    profile: /^(A\d|B[12]|C[12])$/,
    cap: /^B([4-8]|22)$/,
    plate: /^(B3|B9|B1[012]|B21|C3|D1)$/,
  },
  seatRailPages: [8],
  box: {
    page: 23,
    tools: [
      { picture: 'hex-key', name: 'Hex keys', label: 'Hex 5, 6 mm', size: '5, 6 mm' },
      { picture: 'spanner', name: 'Spanner', label: '24 mm', size: '24 mm' },
      { picture: 'mallet', name: 'Rubber mallet', label: 'Mallet' },
      { picture: 'tape-measure', name: 'Tape measure', label: 'Tape' },
    ],
    groups: [
      {
        name: 'Box A, profiles',
        parts: [
          boxPart('A1', '160x40, 1350 mm', 2),
          boxPart('A2', '160x40, 500 mm', 1),
          boxPart('A3', '160x40, 490 mm', 1),
          boxPart('A4', '120x40, 850 mm', 2),
          boxPart('A5', '40x40, 500 mm', 2),
        ],
      },
      {
        name: 'Box B, base pack',
        parts: [
          boxPart('B1', '80x40, 650 mm', 1),
          boxPart('B2', '80x40, 320 mm', 1),
          boxPart('B3', 'Corner bracket', 2),
          boxPart('B4', '160x40 cap', 2),
          boxPart('B5', '120x40 cap', 4),
          boxPart('B6', '80x40 cap, angled', 1),
          boxPart('B7', '80x40 cap', 1),
          boxPart('B8', '40x40 cap', 4),
          boxPart('B9', 'Left plate', 1),
          boxPart('B10', 'Right plate', 1),
          boxPart('B11', 'Side plate', 1),
          boxPart('B12', 'Side bracket', 2),
          boxPart('B13', 'M8 x 40', 8),
          boxPart('B14', 'M8 x 25', 18),
          boxPart('B15', 'M8 x 20', 8),
          boxPart('B16', 'M8 x 20 flat', 10),
          boxPart('B17', 'M8 cap-washer', 10),
          boxPart('B18', 'M8 washer, small', 18),
          boxPart('B19', 'M8 washer', 8),
          boxPart('B20', 'M8 slot-nut', 28),
          boxPart('B21', 'Foot plate', 4),
          boxPart('B22', 'Foot', 4),
          boxPart('B23', 'M8 x 25, foot', 8),
          boxPart('B24', 'M16 washer', 8),
          boxPart('B25', 'M16 nut', 8),
          boxPart('B26', 'M8 slot-nut, foot', 8),
        ],
      },
      {
        name: 'Box C, pedal deck',
        parts: [
          boxPart('C1', '160x40, 450 mm', 1),
          boxPart('C2', '80x40, 450 mm', 1),
          boxPart('C3', 'Deck bracket', 2),
          boxPart('C4', 'M8 x 40', 6),
          boxPart('C5', 'M8 x 30', 8),
          boxPart('C6', 'M6 x 16', 12, { partNumber: 'B15', scale: 0.75 }),
          boxPart('C7', 'M5 x 16', 12, { partNumber: 'B15', scale: 0.62 }),
          boxPart('C8', 'M8 cap-washer', 14),
          boxPart('C9', 'M8 washer', 14),
          boxPart('C10', 'M8 slot-nut', 6),
          boxPart('C11', 'M6 slot-nut', 12, { partNumber: 'C10', scale: 0.85 }),
          boxPart('C12', 'M5 slot-nut', 12, { partNumber: 'C10', scale: 0.75 }),
        ],
      },
      {
        name: 'Box D, wheel deck (optional)',
        parts: [
          boxPart('D1', 'Wheel deck', 1),
          boxPart('D2', 'M8 x 50', 2),
          boxPart('D3', 'M8 x 20', 2),
          boxPart('D4', 'M8 washer', 4),
          boxPart('D5', 'M8 slot-nut', 4),
        ],
      },
    ],
  },
  steps: [
    {
      page: 2,
      title: 'Get your tools and count the parts',
      description:
        'Get hex keys, a 24 mm spanner, a rubber mallet and a tape measure. Check your parts against pages 23 and 24.',
      items: [
        { label: 'Hex key', quantity: '5/6MM' },
        { label: 'Spanner', quantity: '24MM' },
      ],
      itemsTitle: 'Tool sizes',
      viewDirection: [-0.6, 0.6, 0.9],
      isFinished: true,
    },
    {
      page: 3,
      title: 'Join the long rails with the crossbeam',
      description:
        'Stand the crossbeam between the rails, in line with the drilled holes. Bolt through each rail from the outside, two bolts per side.',
      items: [
        item('A1', '1350MM', '2X'),
        item('A2', '500MM', '1X'),
        item('B13', 'M8 X 40', '4X'),
        item('B18', THIN_WASHER, '4X'),
      ],
      quote: {
        text: 'the counterbores should point (arrows) to the outside of the cockpit.',
        page: 3,
      },
      viewDirection: [-0.6, 0.7, 0.9],
    },
    {
      page: 4,
      title: 'Put the corner brackets on the rear profile',
      description: 'Bolt one rounded corner bracket to each end of the 490 mm profile.',
      items: [
        item('A3', '490MM', '1X'),
        item('B3', 'Corner Bracket', '2X'),
        item('B15', 'M8 X 20', '4X'),
      ],
      viewDirection: [-0.8, 0.5, 0.5],
      isFocused: true,
    },
    {
      page: 5,
      title: 'Close the rear of the frame',
      description:
        'Turn the frame upside down. Bolt the rear assembly to the rail ends, press on the front end-caps and put eight slot-nuts in the upper slots for the feet.',
      items: [
        item('B4', 'Profile 160x40 End-Cap', '2X'),
        item('B15', 'M8 X 20', '4X'),
        item('B26', SLOT_NUT, '8X'),
      ],
      phaseLabels: { [Phase.Dock]: 'Move the rear assembly to the rails' },
      viewDirection: [-0.8, 0.8, 0.7],
      isFlipped: true,
    },
    {
      page: 6,
      title: 'Build the four feet',
      description:
        'Screw one M16 nut onto the stud, add a washer, then the plate, the second washer and the second nut. Make two left and two right versions. They are mirror images.',
      items: [
        item('B21', 'Foot Support Plate', '1X'),
        item('B22', 'Foot', '1X'),
        item('B25', 'Nut M16', '2X'),
        item('B24', 'Washer M16', '2X'),
      ],
      itemsTitle: 'Exact labels for one foot',
      phaseLabels: {
        [Phase.Main]: 'Push the foot through the plate',
        [Phase.Washers]: 'Add the upper washer',
        [Phase.LockNuts]: 'Tighten the upper nut',
      },
      viewDirection: [-0.6, 0.35, 0.8],
      isFocused: true,
    },
    {
      page: 7,
      title: 'Bolt the feet to the frame',
      description:
        'Keep the frame upside down. Point every foot outward, toward the nearest corner, and use two bolts per plate.',
      items: [item('B23', 'M8 X 25', '8X')],
      phaseLabels: { [Phase.Dock]: 'Set the feet on the frame' },
      viewDirection: [-0.7, 0.8, 0.8],
      isFlipped: true,
    },
    {
      page: 8,
      title: 'Mount the seat rails',
      description:
        'Turn the frame onto its feet. Bolt both seat rails to the rear profile and the crossbeam from above. The last step lists gaps per seat.',
      items: [
        item('A5', '500MM', '2X'),
        item('B8', 'Profile 40X40 End-Cap', '4X'),
        item('B13', 'M8 X 40', '4X'),
        item('B18', THIN_WASHER, '4X'),
        item('B20', SLOT_NUT, '4X'),
      ],
      phaseLabels: { [Phase.Main]: 'Lower the seat rails into place' },
      viewDirection: [-0.6, 0.8, 0.8],
    },
    {
      page: 9,
      title: 'Build the pedal deck',
      description:
        'Bolt a bracket to both ends of the two profiles, four bolts per side. The manual draws the deck upside down.',
      items: [
        item('C1', '450MM', '1X'),
        item('C2', '450MM', '1X'),
        item('C3', 'Pedal Deck Bracket', '2X'),
        item('C8', CAP_WASHER, '8X'),
        item('C5', 'M8 X 30', '8X'),
        item('C9', THIN_WASHER, '8X'),
      ],
      viewDirection: [-0.6, 0.5, 0.9],
      isFocused: true,
    },
    {
      page: 10,
      title: 'Mount the pedal deck',
      description:
        'Lower the deck between the rails. Bolt it to the inner faces, two bolts per side. The slots let you change its height and angle.',
      items: [
        item('C8', CAP_WASHER, '4X'),
        item('C4', 'M8 X 40', '4X'),
        item('C9', THIN_WASHER, '4X'),
        item('C10', SLOT_NUT, '4X'),
      ],
      phaseLabels: { [Phase.Dock]: 'Lower the pedal deck into place' },
      viewDirection: [-0.7, 0.8, 0.7],
    },
    {
      page: 11,
      title: 'Prepare the two uprights',
      description:
        'Bolt a sandwich plate to the lower end of each upright and press on both end-caps. The plates are angled: B9 is for the left side, B10 for the right.',
      items: [
        item('A4', '850MM', '1X'),
        item('B5', 'Profile 120X40 End-Cap Angled', '2X'),
        item('B9', 'Upright Sandwich LEFT', '1X'),
        item('B10', 'Upright Sandwich RIGHT', '1X'),
        item('B16', 'M8 X 20', '4X'),
        item('B20', SLOT_NUT, '4X'),
      ],
      itemsTitle: 'Exact labels for one upright, B9 or B10',
      buildTwice: true,
      phaseLabels: { [Phase.Main]: 'Place the sandwich plates' },
      viewDirection: [-0.6, 0.35, -0.9],
      isFocused: true,
    },
    {
      page: 12,
      title: 'Mount the uprights',
      description:
        'Hold each upright against the outside of its rail, leaning back toward the seat. Use four bolts per side.',
      items: [
        item('B17', CAP_WASHER, '8X'),
        item('B14', 'M8 X 25', '8X'),
        item('B18', THIN_WASHER, '8X'),
        item('B20', SLOT_NUT, '8X'),
      ],
      phaseLabels: { [Phase.Dock]: 'Move the uprights to the rails' },
      viewDirection: [-0.6, 0.6, 0.9],
    },
    {
      page: 13,
      title: 'Mount the wheel deck',
      description:
        'Bolt the deck between the uprights. This guide uses the wheel deck. With a Front Mount, follow pages 14 to 18 of the manual instead, then continue here.',
      items: [
        item('D1', 'Wheel Deck', '1X'),
        item('D2', 'M8 X 50', '2X'),
        item('D3', 'M8 X 20', '2X'),
        item('D4', WASHER, '4X'),
        item('D5', SLOT_NUT, '4X'),
      ],
      phaseLabels: { [Phase.Dock]: 'Lower the wheel deck into place' },
      viewDirection: [-0.7, 0.7, 0.6],
    },
    {
      page: 19,
      title: 'Prepare the side mount arm',
      description:
        'Bolt a side mount bracket to one end of the 650 mm profile and cap the other end. Leave two loose slot-nuts in the bottom slot for the post.',
      items: [
        item('B1', '650MM', '1X'),
        item('B7', 'Profile 80X40 End-Cap', '1X'),
        item('B12', SIDE_MOUNT_BRACKET, '1X'),
        item('B14', 'M8 X 25', '2X'),
        item('B19', WASHER, '2X'),
        item('B20', SLOT_NUT, '2X'),
      ],
      viewDirection: [0.7, 0.3, 0.9],
      isFocused: true,
    },
    {
      page: 20,
      title: 'Prepare the side mount post',
      description:
        'Bolt the second side mount bracket to the straight end of the 320 mm profile. Bolt the sandwich plate near the angled end.',
      items: [
        item('B2', '320MM', '1X'),
        item('B6', 'Profile 80X40 End-Cap Angled', '1X'),
        item('B12', SIDE_MOUNT_BRACKET, '1X'),
        item('B11', 'Side Mount Sandwich Plate', '1X'),
        item('B14', 'M8 X 25', '2X'),
        item('B16', 'M8 X 20', '2X'),
        item('B19', WASHER, '2X'),
        item('B20', SLOT_NUT, '2X'),
      ],
      phaseLabels: { [Phase.Main]: 'Position the bracket and plate' },
      viewDirection: [-0.7, 0.4, -0.9],
      isFocused: true,
    },
    {
      page: 21,
      title: 'Mount the side mount post',
      description:
        'Bolt the post to the outside of the right rail. Put the other two slot-nuts in the rear slot of the right upright.',
      items: [
        item('B17', CAP_WASHER, '2X'),
        item('B14', 'M8 X 25', '2X'),
        item('B18', THIN_WASHER, '2X'),
        item('B20', SLOT_NUT, '4X'),
      ],
      phaseLabels: { [Phase.Dock]: 'Move the post to the rail' },
      viewDirection: [-0.7, 0.5, 0.9],
    },
    {
      page: 22,
      title: 'Mount the side mount arm',
      description:
        'Rest the arm on the post and against the upright. Bolt it from below and at the upright, two bolts each.',
      items: [item('B14', 'M8 X 25', '4X'), item('B19', WASHER, '4X')],
      phaseLabels: { [Phase.Dock]: 'Move the arm into place' },
      viewDirection: [-0.7, 0.35, 0.9],
    },
    {
      page: 25,
      title: 'Set the seat rails to your seat',
      description:
        'Measure between the inner faces of the seat rails. The wheelbase holes are on page 26.',
      items: [
        { label: 'Speed 1', quantity: '380MM or 15"' },
        { label: 'Speed 1 XXL', quantity: '440MM or 17.3"' },
        { label: 'Speed 3', quantity: '370MM or 14.6"' },
        { label: 'Sparco Circuit II', quantity: '400MM or 15.7"' },
        { label: 'Sparco Grid', quantity: '400MM or 15.7"' },
        { label: 'Sparco Rev', quantity: '370MM or 14.6"' },
        { label: 'Sparco R100', quantity: '305MM or 12"' },
      ],
      dimension: { from: [250, 205, -190], to: [250, 205, 190], label: '380MM or 15"' },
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
            alt="Sim-Lab P1X Pro assembly, from the first part to the finished build"
            width="640"
            height="480"
            loading="lazy"
          />
        </picture>
      </StepPanel>
    </template>
  </GuideLayout>
</template>
