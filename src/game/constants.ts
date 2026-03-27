import type { PieceDefinition, TetrominoType } from './types'

export const BOARD_WIDTH = 10
export const BOARD_HEIGHT = 20
export const DROP_INTERVAL_MS = 700
export const SOFT_DROP_INTERVAL_MS = 45

const I_SHAPE = [
  [0, 0, 0, 0],
  [1, 1, 1, 1],
  [0, 0, 0, 0],
  [0, 0, 0, 0],
]

const O_SHAPE = [
  [1, 1],
  [1, 1],
]

const T_SHAPE = [
  [0, 1, 0],
  [1, 1, 1],
  [0, 0, 0],
]

const S_SHAPE = [
  [0, 1, 1],
  [1, 1, 0],
  [0, 0, 0],
]

const Z_SHAPE = [
  [1, 1, 0],
  [0, 1, 1],
  [0, 0, 0],
]

const J_SHAPE = [
  [1, 0, 0],
  [1, 1, 1],
  [0, 0, 0],
]

const L_SHAPE = [
  [0, 0, 1],
  [1, 1, 1],
  [0, 0, 0],
]

const rotateMatrixClockwise = (matrix: number[][]): number[][] =>
  matrix[0].map((_, index) => matrix.map((row) => row[index]).reverse())

const buildRotations = (base: number[][]): number[][][] => {
  const rotations = [base]

  while (rotations.length < 4) {
    rotations.push(rotateMatrixClockwise(rotations[rotations.length - 1]))
  }

  return rotations
}

export const PIECES: Record<TetrominoType, PieceDefinition> = {
  I: { type: 'I', color: '#43d9bd', rotations: buildRotations(I_SHAPE) },
  O: { type: 'O', color: '#f2c94c', rotations: buildRotations(O_SHAPE) },
  T: { type: 'T', color: '#ff7a59', rotations: buildRotations(T_SHAPE) },
  S: { type: 'S', color: '#7bdc65', rotations: buildRotations(S_SHAPE) },
  Z: { type: 'Z', color: '#f05d5e', rotations: buildRotations(Z_SHAPE) },
  J: { type: 'J', color: '#3f8efc', rotations: buildRotations(J_SHAPE) },
  L: { type: 'L', color: '#ff9f1c', rotations: buildRotations(L_SHAPE) },
}

export const PIECE_ORDER = Object.keys(PIECES) as TetrominoType[]

export const SCORE_BY_LINES: Record<number, number> = {
  0: 0,
  1: 100,
  2: 300,
  3: 500,
  4: 800,
}

export const WALL_KICK_OFFSETS = [
  { x: 0, y: 0 },
  { x: -1, y: 0 },
  { x: 1, y: 0 },
  { x: -2, y: 0 },
  { x: 2, y: 0 },
  { x: 0, y: -1 },
]
