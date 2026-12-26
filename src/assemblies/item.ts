import type { StepItem } from './types'

export const item = (partNumber: string, label: string, quantity: string): StepItem => ({
  partNumber,
  label,
  quantity,
})
