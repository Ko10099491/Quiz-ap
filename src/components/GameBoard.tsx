import type { CSSProperties } from 'react'
import { getCellColor } from '../game/engine'
import type { Board } from '../game/types'

type GameBoardProps = {
  board: Board
}

export const GameBoard = ({ board }: GameBoardProps) => (
  <div className="board" aria-label="Tetris board">
    {board.flatMap((row, rowIndex) =>
      row.map((cell, cellIndex) => (
        <div
          key={`${rowIndex}-${cellIndex}`}
          className={`cell${cell ? ' cell--filled' : ''}`}
          style={{ '--cell-color': getCellColor(cell) } as CSSProperties}
        />
      )),
    )}
  </div>
)
