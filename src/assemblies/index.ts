import { gt1Evo } from './gt1-evo'
import type { Assembly } from './types'

export const assemblies: Assembly[] = [gt1Evo]

export const findAssembly = (id: string) => assemblies.find((assembly) => assembly.id === id)
