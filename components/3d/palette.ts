export interface ScenePalette {
  bg: string
  floor: string
  gridCell: string
  gridSection: string
  blue: string
  cyan: string
  violet: string
  gold: string
  metal: string
  body: string
  bodyAlt: string
  screen: string
  light: string
}

const DARK: ScenePalette = {
  bg: '#081426',
  floor: '#0a1b33',
  gridCell: '#16314f',
  gridSection: '#22496f',
  blue: '#2f7bff',
  cyan: '#22d3ee',
  violet: '#a48bea',
  gold: '#d6b56d',
  metal: '#9fb0c6',
  body: '#17304f',
  bodyAlt: '#0d2039',
  screen: '#03101e',
  light: '#f2f6fc',
}

const LIGHT: ScenePalette = {
  bg: '#f5f2ea',
  floor: '#e4ddcc',
  gridCell: '#d2c9b4',
  gridSection: '#a89b80',
  blue: '#1d5fd6',
  cyan: '#0891b2',
  violet: '#6a4bc0',
  gold: '#8f6c24',
  metal: '#5f728c',
  body: '#8ea2bd',
  bodyAlt: '#4f6480',
  screen: '#04121f',
  light: '#1b324f',
}

export function getScenePalette(dark: boolean): ScenePalette {
  return dark ? DARK : LIGHT
}

export type Vec3 = [number, number, number]
