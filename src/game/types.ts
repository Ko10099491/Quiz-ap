export type CellValue = '' | TetrominoType

export type TetrominoType = 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L'

export type Matrix = number[][]

export type Board = CellValue[][]

export type Position = {
  x: number
  y: number
}

export type PieceDefinition = {
  type: TetrominoType
  color: string
  rotations: Matrix[]
}

export type ActivePiece = {
  type: TetrominoType
  rotation: number
  position: Position
}

export type GameStatus = 'idle' | 'playing' | 'gameover'

export type GameState = {
  board: Board
  activePiece: ActivePiece | null
  score: number
  linesCleared: number
  status: GameStatus
}
