<script lang="ts">
import partNumbers from '../assets/gt-omega-prime/parts.json'
import { boxPart, defineGuide, item, Phase } from '../engine/guide'

const FROM_DRAWING = 'Read from the drawing, no counts given'
const keepLoose = (place: string, page: number) => ({
  text: `Keep your bolts loose until you configure your ideal ${place} positioning. Then tighten everything up.`,
  page,
})

export const guide = defineGuide({
  id: 'gt-omega-prime',
  /** Title in search results. */
  title: 'GT Omega Prime manual: assembly instructions in 3D',
  /** What goes wrong with this Manual, for search results and the first Step. */
  problem:
    'Part 13 is an end cap in the GT Omega Prime box list, but the shifter plate in step 4. See which part the manual means in 3D, step by step.',
  files: import.meta.glob<string>('../assets/gt-omega-prime/*.{webp,gif,pdf}', {
    eager: true,
    query: '?url',
    import: 'default',
  }),
  partNumbers,
  loadModel: async () => (await import('../models/gt-omega-prime')).buildModel(),
  flipAxisHeight: 80,
  finishes: {
    profile: /^([1-6]|Tray profile)$/,
    cap: /^1[1-4]$/,
    plate: /^([7-9]|10|Bracket|Wheel deck|Side bracket)$/,
  },
  box: {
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
  },
  steps: [
    {
      page: 4,
      title: 'Get your tools and count the parts',
      description:
        'The tools are in the box. Check your parts against this page. Part numbers in this guide are the ones printed here.',
      items: [
        { label: 'Hex key', quantity: '4M, 5M, 6M' },
        { label: 'Spanner', quantity: 'M10, M13, M14' },
      ],
      itemsTitle: 'Tools',
      viewDirection: [-0.7, 0.6, 0.9],
      isFinished: true,
    },
    {
      page: 5,
      title: 'Build the base',
      description:
        'Put T-nuts in the profile channels. Join the two long rails and the two cross profiles with a bracket at the top and bottom of every inside corner.',
      items: [
        item('1', '1370 X 160 X 40', 'X2'),
        item('2', '500 X 160 X 40', 'X2'),
        item('8 X 16', 'Bolt 8M', 'X16'),
        item('T-Nut', 'T-Nut', 'X16'),
        item('Bracket', 'Corner bracket', 'X8'),
      ],
      quote: { text: 'Avoid over-tightening screws. As this may damage the product.', page: 5 },
      viewDirection: [-0.6, 0.9, 0.6],
    },
    {
      page: 6.1,
      title: 'Prepare the seat rails',
      description:
        'Mount your seat base on the two 500 mm profiles, then put brackets on the inside of each. The guide draws the profiles without the seat. Manual step 2a.',
      items: [
        item('6', '500 X 40 X 40', 'X2'),
        item('Bracket', 'Corner bracket', 'X4'),
        item('8 X 16', 'Bolt 8M', 'X4'),
        item('T-Nut', 'T-Nut', 'X4'),
      ],
      itemsTitle: FROM_DRAWING,
      viewDirection: [-0.7, 0.7, 0.6],
      isFocused: true,
    },
    {
      page: 6.2,
      title: 'Mount the seat rails',
      description:
        'Bolt the brackets to the cockpit frame and set the seat where you want it. Other seat brands can need a different process. Manual step 2b.',
      items: [item('8 X 16', 'Bolt 8M', 'X4'), item('T-Nut', 'T-Nut', 'X4')],
      itemsTitle: FROM_DRAWING,
      phaseLabels: { [Phase.Dock]: 'Lower the seat rails into place' },
      viewDirection: [-0.6, 0.8, 0.8],
    },
    {
      page: 7.1,
      title: 'Put the sandwich plates on the uprights',
      description:
        'Bolt a plate to the lower end of each upright with four countersunk bolts. The manual counts the hardware for both halves of step 3a together: X16 bolts and X16 T-nuts.',
      items: [
        item('3', '780 X 120 X 40', 'X2'),
        item('7', '200 X 160 X 10', 'X2'),
        item('Countersunk', 'Countersunk bolt', 'X8'),
        item('T-Nut', 'T-Nut', 'X8'),
      ],
      itemsTitle: 'Half of the step 3a hardware',
      phaseLabels: { [Phase.Main]: 'Position the sandwich plates' },
      viewDirection: [-0.6, 0.35, -0.9],
      isFocused: true,
    },
    {
      page: 7.2,
      title: 'Mount the uprights',
      description:
        'Hold each upright against the outside of its rail and bolt the four corners of the plate to the rail. This is the other half of manual step 3a.',
      items: [
        item('Countersunk', 'Countersunk bolt', 'X8'),
        item('T-Nut', 'T-Nut', 'X8'),
      ],
      itemsTitle: 'Half of the step 3a hardware',
      phaseLabels: { [Phase.Dock]: 'Move the uprights to the rails' },
      viewDirection: [-0.6, 0.6, 0.9],
    },
    {
      page: 7.3,
      title: 'Build the side support bracket',
      description:
        'Join the post and the arm with two brackets and put two more at the free end. Add the sandwich plate and the shifter bracket. This drawing numbers them 11 and 12. For a left-side shifter, build it mirrored. Manual step 3b.',
      items: [
        item('4', '800 X 80 X 40', 'X1'),
        item('5', '320 X 40 X 40', 'X1'),
        item('8', 'Sandwich Plate', 'X1'),
        item('10', 'Shifter bracket', 'X1'),
        item('8 X 16', 'Bolt 8M', 'X6'),
        item('T-Nut', 'T-Nut', 'X9'),
        item('8 X 20', 'Bolt 8M', 'X2'),
        item('Countersunk', 'Countersunk bolt', 'X1'),
        item('Bracket', 'Corner bracket', 'X4'),
      ],
      phaseLabels: { [Phase.Main]: 'Position the brackets and plates' },
      viewDirection: [-0.5, 0.4, 0.9],
      isFocused: true,
    },
    {
      page: 8.1,
      title: 'Mount the side support',
      description:
        'Bolt the arm to the upright and the sandwich plate to the rail. This is the first half of manual step 4a.',
      items: [
        item('8 X 16', 'Bolt 8M', 'X2'),
        item('Countersunk', 'Countersunk bolt', 'X2'),
        item('T-Nut', 'T-Nut', 'X4'),
      ],
      phaseLabels: { [Phase.Dock]: 'Move the side support into place' },
      viewDirection: [-0.7, 0.6, 0.9],
    },
    {
      page: 8.2,
      title: 'Mount the shifter plate',
      description:
        'Bolt the shifter plate to its bracket. This drawing numbers the plate 13. This is the other half of manual step 4a.',
      items: [
        item('9', 'Shifter plate', 'X1'),
        item('6 X 16', 'Bolt 6M', 'X2'),
        item('6M nut', 'Flange nut', 'X2'),
      ],
      phaseLabels: {
        [Phase.Main]: 'Position the shifter plate',
        [Phase.LockNuts]: 'Tighten the flange nuts',
      },
      viewDirection: [-0.7, 0.6, 0.9],
    },
    {
      page: 8.3,
      title: 'Add the feet and end caps',
      description:
        'Tilt the cockpit on one side. Screw three feet under each rail and press a cap on every open profile end. Manual step 4b.',
      items: [
        item('11', '40X40 cap', 'X6'),
        item('12', '120X40 cap', 'X4'),
        item('13', '160X40 cap', 'X4'),
        item('14', 'Foot', 'X6'),
        item('T-Nut', 'T-Nut', 'X6'),
      ],
      phaseLabels: { [Phase.Main]: 'Screw in the feet' },
      viewDirection: [-0.7, 0.6, 0.9],
      isOnItsSide: true,
      hasCloseUpFromBelow: true,
    },
    {
      page: 9,
      title: 'Mount the wheel deck',
      description:
        'Bolt the deck between the uprights at the height and angle you like. Manual step 5.',
      items: [
        item('Wheel deck', 'Wheel deck', 'X1'),
        item('8 X 16', 'Bolt', 'X4'),
        item('T-Nut', 'T-Nut', 'X4'),
      ],
      itemsTitle: FROM_DRAWING,
      quote: keepLoose('wheel deck', 9),
      phaseLabels: { [Phase.Main]: 'Lower the wheel deck into place' },
      viewDirection: [-0.7, 0.7, 0.7],
    },
    {
      page: 10.1,
      title: 'Mount the pedal tray brackets',
      description:
        'Put T-nuts in the inner channels of the long rails. Line up the side brackets and bolt them in place. Manual step 6a.',
      items: [
        item('Side bracket', 'Pedal tray side bracket', 'X2'),
        item('8 X 16', 'Bolt', 'X8'),
        item('T-Nut', 'T-Nut', 'X8'),
      ],
      itemsTitle: FROM_DRAWING,
      phaseLabels: { [Phase.Main]: 'Position the side brackets' },
      viewDirection: [0.8, 0.7, 0.7],
    },
    {
      page: 10.2,
      title: 'Mount the pedal tray',
      description:
        'Set the two tray profiles between the side brackets and bolt them from the outside. The guide leaves out the small heel brackets on the tray. Manual step 6b.',
      items: [
        item('Tray profile', 'Pedal tray profile', 'X2'),
        item('Countersunk', 'Countersunk bolt', 'X12'),
      ],
      itemsTitle: FROM_DRAWING,
      quote: keepLoose('pedal tray', 10),
      phaseLabels: { [Phase.Main]: 'Lower the tray profiles into place' },
      viewDirection: [0.8, 0.7, 0.7],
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
            alt="GT Omega Prime assembly, from the first part to the finished build"
            width="640"
            height="480"
            loading="lazy"
          />
        </picture>
      </StepPanel>
    </template>
  </GuideLayout>
</template>
