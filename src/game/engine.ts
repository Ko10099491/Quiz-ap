import {
  BOARD_HEIGHT,
  BOARD_WIDTH,
  PIECES,
  PIECE_ORDER,
  SCORE_BY_LINES,
  WALL_KICK_OFFSETS,
} from './constants'
import type {
  ActivePiece,
  Board,
  CellValue,
  Matrix,
  Position,
  TetrominoType,
} from './types'

export const createEmptyBoard = (): Board =>
  Array.from({ length: BOARD_HEIGHT }, () =>
    Array.from({ length: BOARD_WIDTH }, () => ''),
  )

export const createRandomPiece = (): ActivePiece => {
  const type = PIECE_ORDER[Math.floor(Math.random() * PIECE_ORDER.length)]
  const matrix = PIECES[type].rotations[0]
  const spawnX = Math.floor((BOARD_WIDTH - matrix[0].length) / 2)

  return {
    type,
    rotation: 0,
    position: { x: spawnX, y: 0 },
  }
}

export const getPieceMatrix = (piece: ActivePiece): Matrix =>
  PIECES[piece.type].rotations[piece.rotation]

export const isValidPosition = (
  board: Board,
  matrix: Matrix,
  position: Position,
): boolean => {
  for (let y = 0; y < matrix.length; y += 1) {
    for (let x = 0; x < matrix[y].length; x += 1) {
      if (!matrix[y][x]) {
        continue
      }

      const boardX = position.x + x
      const boardY = position.y + y

      if (boardX < 0 || boardX >= BOARD_WIDTH || boardY >= BOARD_HEIGHT) {
        return false
      }

      if (boardY >= 0 && board[boardY][boardX] !== '') {
        return false
      }
    }
  }

  return true
}

export const movePiece = (
  board: Board,
  piece: ActivePiece,
  delta: Position,
): ActivePiece | null => {
  const nextPosition = {
    x: piece.position.x + delta.x,
    y: piece.position.y + delta.y,
  }

  return isValidPosition(board, getPieceMatrix(piece), nextPosition)
    ? { ...piece, position: nextPosition }
    : null
}

export const rotatePiece = (
  board: Board,
  piece: ActivePiece,
  direction: 1 | -1 = 1,
): ActivePiece | null => {
  const rotations = PIECES[piece.type].rotations
  const rotation =
    (piece.rotation + direction + rotations.length) % rotations.length
  const nextMatrix = rotations[rotation]

  for (const offset of WALL_KICK_OFFSETS) {
    const nextPosition = {
      x: piece.position.x + offset.x,
      y: piece.position.y + offset.y,
    }

    if (isValidPosition(board, nextMatrix, nextPosition)) {
      return {
        ...piece,
        rotation,
        position: nextPosition,
      }
    }
  }

  return null
}

export const mergePieceIntoBoard = (board: Board, piece: ActivePiece): Board => {
  const nextBoard = board.map((row) => [...row])
  const matrix = getPieceMatrix(piece)

  for (let y = 0; y < matrix.length; y += 1) {
    for (let x = 0; x < matrix[y].length; x += 1) {
      if (!matrix[y][x]) {
        continue
      }

      const boardY = piece.position.y + y
      const boardX = piece.position.x + x

      if (boardY >= 0) {
        nextBoard[boardY][boardX] = piece.type
      }
    }
  }

  return nextBoard
}

export const clearLines = (
  board: Board,
): { board: Board; clearedLines: number; scoreDelta: number } => {
  const remainingRows = board.filter((row) => row.some((cell) => cell === ''))
  const clearedLines = BOARD_HEIGHT - remainingRows.length
  const newRows = Array.from({ length: clearedLines }, () =>
    Array.from({ length: BOARD_WIDTH }, () => '' as CellValue),
  )

  return {
    board: [...newRows, ...remainingRows],
    clearedLines,
    scoreDelta: SCORE_BY_LINES[clearedLines] ?? 0,
  }
}

export const lockPiece = (
  board: Board,
  piece: ActivePiece,
): { board: Board; clearedLines: number; scoreDelta: number } => {
  const mergedBoard = mergePieceIntoBoard(board, piece)
  return clearLines(mergedBoard)
}

export const canSpawnPiece = (board: Board, piece: ActivePiece): boolean =>
  isValidPosition(board, getPieceMatrix(piece), piece.position)

export const getBoardWithActivePiece = (
  board: Board,
  piece: ActivePiece | null,
): Board => {
  if (!piece) {
    return board
  }

  const nextBoard = board.map((row) => [...row])
  const matrix = getPieceMatrix(piece)

  for (let y = 0; y < matrix.length; y += 1) {
    for (let x = 0; x < matrix[y].length; x += 1) {
      if (!matrix[y][x]) {
        continue
      }

      const boardY = piece.position.y + y
      const boardX = piece.position.x + x

      if (
        boardY >= 0 &&
        boardY < BOARD_HEIGHT &&
        boardX >= 0 &&
        boardX < BOARD_WIDTH
      ) {
        nextBoard[boardY][boardX] = piece.type
      }
    }
  }

  return nextBoard
}

export const getCellColor = (cell: CellValue): string =>
  cell ? PIECES[cell].color : 'transparent'

export const getPieceColor = (type: TetrominoType): string => PIECES[type].color
