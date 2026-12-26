import type { BoxPart } from './types'

export const boxPart = (
  partNumber: string,
  name: string,
  quantity: number,
  picture?: BoxPart['picture'],
): BoxPart => ({ partNumber, name: name.replace(/ mm$/, '\u00a0mm'), quantity, picture })
