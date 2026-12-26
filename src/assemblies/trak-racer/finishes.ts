import type { Finishes } from '../types'

export const finishes: Finishes = {
  profile: /^(AP|TR)-\d/,
  cap: /^(EC|FR|OHK|SL-M8)/,
  strip: /^PS-/,
  steel: /^(NS|SF|SH|WF|WL|NF)-/,
  plate: /./,
}
