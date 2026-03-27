import { useEffect, useMemo, useRef, useState } from 'react'
import { GameBoard } from './components/GameBoard'
import { DROP_INTERVAL_MS, SOFT_DROP_INTERVAL_MS } from './game/constants'
import {
  canSpawnPiece,
  createEmptyBoard,
  createRandomPiece,
  getBoardWithActivePiece,
  lockPiece,
  movePiece,
  rotatePiece,
} from './game/engine'
import type { ActivePiece, Board, GameStatus } from './game/types'

type GameSnapshot = {
  board: Board
  activePiece: ActivePiece | null
  score: number
  linesCleared: number
  status: GameStatus
}

const initialSnapshot = (): GameSnapshot => ({
  board: createEmptyBoard(),
  activePiece: null,
  score: 0,
  linesCleared: 0,
  status: 'idle',
})

const spawnPieceOnBoard = (board: Board) => {
  const piece = createRandomPiece()

  return {
    piece,
    gameOver: !canSpawnPiece(board, piece),
  }
}

function App() {
  const [game, setGame] = useState<GameSnapshot>(initialSnapshot)
  const [softDrop, setSoftDrop] = useState(false)
  const gameRef = useRef(game)

  useEffect(() => {
    gameRef.current = game
  }, [game])

  const displayedBoard = useMemo(
    () => getBoardWithActivePiece(game.board, game.activePiece),
    [game.board, game.activePiece],
  )

  const startGame = () => {
    const emptyBoard = createEmptyBoard()
    const { piece, gameOver } = spawnPieceOnBoard(emptyBoard)

    setGame({
      board: emptyBoard,
      activePiece: gameOver ? null : piece,
      score: 0,
      linesCleared: 0,
      status: gameOver ? 'gameover' : 'playing',
    })
    setSoftDrop(false)
  }

  const tick = () => {
    setGame((current) => {
      if (current.status !== 'playing' || !current.activePiece) {
        return current
      }

      const moved = movePiece(current.board, current.activePiece, { x: 0, y: 1 })

      if (moved) {
        return { ...current, activePiece: moved }
      }

      const { board, clearedLines, scoreDelta } = lockPiece(
        current.board,
        current.activePiece,
      )
      const { piece, gameOver } = spawnPieceOnBoard(board)

      return {
        board,
        activePiece: gameOver ? null : piece,
        score: current.score + scoreDelta,
        linesCleared: current.linesCleared + clearedLines,
        status: gameOver ? 'gameover' : 'playing',
      }
    })
  }

  useEffect(() => {
    if (game.status !== 'playing') {
      return undefined
    }

    const interval = window.setInterval(
      tick,
      softDrop ? SOFT_DROP_INTERVAL_MS : DROP_INTERVAL_MS,
    )

    return () => window.clearInterval(interval)
  }, [game.status, softDrop])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const current = gameRef.current

      if (current.status !== 'playing' || !current.activePiece) {
        if (event.code === 'Space') {
          event.preventDefault()
          startGame()
        }
        return
      }

      if (event.repeat && event.code !== 'ArrowDown') {
        return
      }

      switch (event.code) {
        case 'ArrowLeft':
          event.preventDefault()
          setGame((state) => {
            if (!state.activePiece) {
              return state
            }
            const moved = movePiece(state.board, state.activePiece, { x: -1, y: 0 })
            return moved ? { ...state, activePiece: moved } : state
          })
          break
        case 'ArrowRight':
          event.preventDefault()
          setGame((state) => {
            if (!state.activePiece) {
              return state
            }
            const moved = movePiece(state.board, state.activePiece, { x: 1, y: 0 })
            return moved ? { ...state, activePiece: moved } : state
          })
          break
        case 'ArrowUp':
        case 'KeyX':
          event.preventDefault()
          setGame((state) => {
            if (!state.activePiece) {
              return state
            }
            const rotated = rotatePiece(state.board, state.activePiece, 1)
            return rotated ? { ...state, activePiece: rotated } : state
          })
          break
        case 'KeyZ':
          event.preventDefault()
          setGame((state) => {
            if (!state.activePiece) {
              return state
            }
            const rotated = rotatePiece(state.board, state.activePiece, -1)
            return rotated ? { ...state, activePiece: rotated } : state
          })
          break
        case 'ArrowDown':
          event.preventDefault()
          setSoftDrop(true)
          break
        case 'Space':
          event.preventDefault()
          startGame()
          break
        default:
          break
      }
    }

    const handleKeyUp = (event: KeyboardEvent) => {
      if (event.code === 'ArrowDown') {
        setSoftDrop(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [])

  return (
    <main className="app-shell">
      <section className="game-panel">
        <div className="copy">
          <p className="eyebrow">React + Vite Tetris</p>
          <h1>Playable first-pass Tetris</h1>
          <p className="description">
            A compact browser Tetris with movement, rotation, soft drop, line
            clears, scoring, and game over handling.
          </p>
        </div>

        <div className="layout">
          <GameBoard board={displayedBoard} />

          <aside className="hud">
            <div className="stat-card">
              <span className="stat-label">Status</span>
              <strong>{game.status === 'idle' ? 'Ready' : game.status}</strong>
            </div>
            <div className="stat-card">
              <span className="stat-label">Score</span>
              <strong>{game.score}</strong>
            </div>
            <div className="stat-card">
              <span className="stat-label">Lines</span>
              <strong>{game.linesCleared}</strong>
            </div>

            <button className="primary-button" type="button" onClick={startGame}>
              {game.status === 'playing' ? 'Restart' : 'Start Game'}
            </button>

            <div className="controls">
              <p>Controls</p>
              <ul>
                <li>Left / Right: move</li>
                <li>Up or X: rotate</li>
                <li>`Z`: rotate back</li>
                <li>Down: soft drop</li>
                <li>Space: start / restart</li>
              </ul>
            </div>

            {game.status === 'gameover' ? (
              <div className="gameover-banner">Game Over</div>
            ) : null}
          </aside>
        </div>
      </section>
    </main>
  )
}

export default App
