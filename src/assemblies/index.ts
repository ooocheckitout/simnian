import { gtOmegaPrime } from './gt-omega-prime'
import { gt1Evo } from './gt1-evo'
import { p1xPro } from './p1x-pro'
import { tr120s } from './tr120s'
import { tr160s } from './tr160s'
import type { Assembly } from './types'
import { wheelStand2 } from './wheel-stand-2'

export const assemblies: Assembly[] = [gt1Evo, p1xPro, tr120s, tr160s, gtOmegaPrime, wheelStand2]

export const findAssembly = (id: string) => assemblies.find((assembly) => assembly.id === id)
