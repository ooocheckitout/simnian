import { findAssembly } from './assemblies'

export interface SavedBuild {
  assemblyId: string
  stepNumber: number
}

const STORAGE_KEY = 'simnian-builds'

const isValid = ({ assemblyId, stepNumber }: SavedBuild) => {
  const stepCount = findAssembly(assemblyId)?.steps.length ?? 0
  return Number.isInteger(stepNumber) && stepNumber > 1 && stepNumber <= stepCount
}

/** Unfinished builds, the latest first. */
export function savedBuilds(): SavedBuild[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    return Array.isArray(saved) ? saved.filter((build) => build && isValid(build)) : []
  } catch {
    return []
  }
}

function write(assemblyId: string, latest: SavedBuild[]) {
  const others = savedBuilds().filter((build) => build.assemblyId !== assemblyId)
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...latest, ...others]))
  } catch {
    // Storage can be blocked or full. The guide works without it.
  }
}

/** Opening the first Step is not a start, so it saves nothing. */
export const saveBuild = (assemblyId: string, stepNumber: number) => {
  if (stepNumber > 1) write(assemblyId, [{ assemblyId, stepNumber }])
}

export const forgetBuild = (assemblyId: string) => write(assemblyId, [])
