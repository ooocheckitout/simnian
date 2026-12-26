import type { Assembly } from './types'

const normalize = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

/** Matches brand and model, with or without the spaces and dashes: "simlab", "gt1 evo". */
export function searchAssemblies(assemblies: Assembly[], query: string) {
  const words = normalize(query).split(' ')
  return assemblies.filter(({ manufacturer, name }) => {
    const text = normalize(`${manufacturer} ${name}`)
    const joined = text.replaceAll(' ', '')
    return (
      joined.includes(words.join('')) ||
      words.every((word) => text.includes(word) || joined.includes(word))
    )
  })
}
