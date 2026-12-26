const urls = import.meta.glob<string>('./*/pictures/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})
const partNumbers = import.meta.glob<string[]>('./*/pictures/parts.json', {
  eager: true,
  import: 'default',
})

export const BUILD_SHEET = { columns: 4, count: 12 }
export const PARTS_COLUMNS = 8
export const STEPS_COLUMNS = 6

export const sheetUrl = (assemblyId: string, sheet: 'build' | 'parts' | 'steps') =>
  urls[`./${assemblyId}/pictures/${sheet}.webp`]

export const manualPageUrl = (assemblyId: string, page: number) =>
  urls[`./${assemblyId}/pictures/page-${page}.webp`]

export const partPictureIndex = (assemblyId: string, partNumber: string) =>
  partNumbers[`./${assemblyId}/pictures/parts.json`]?.indexOf(partNumber) ?? -1
