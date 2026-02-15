"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import {
  createEmptyBoard,
  getRandomPiece,
  isValidMove,
  rotatePiece,
  placePiece,
  clearLines,
  calculateScore,
  getLevel,
  getDropInterval,
  getGhostPosition,
  BOARD_WIDTH,
  type Board,
  type Piece,
} from "@/lib/tetris"
import { TetrisBoard } from "./tetris-board"
import { NextPiece } from "./next-piece"
import { ScoreDisplay } from "./score-display"
import { TouchControls } from "./touch-controls"
import { useIsMobile } from "@/hooks/use-mobile"
import { Play, Pause, RotateCcw } from "lucide-react"

type GameState = "idle" | "playing" | "paused" | "gameover"

export function TetrisGame() {
  const isMobile = useIsMobile()
  const cellSize = isMobile ? 22 : 28

  const [board, setBoard] = useState<Board>(createEmptyBoard())
  const [currentPiece, setCurrentPiece] = useState<Piece | null>(null)
  const [nextPiece, setNextPiece] = useState<Piece | null>(null)
  const [gameState, setGameState] = useState<GameState>("idle")
  const [score, setScore] = useState(0)
  const [lines, setLines] = useState(0)
  const [level, setLevel] = useState(0)

  const gameLoopRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const boardRef = useRef(board)
  const currentPieceRef = useRef(currentPiece)
  const gameStateRef = useRef(gameState)

  boardRef.current = board
  currentPieceRef.current = currentPiece
  gameStateRef.current = gameState

  const spawnPiece = useCallback(() => {
    const piece = nextPiece || getRandomPiece()
    const next = getRandomPiece()

    if (!isValidMove(boardRef.current, piece, 0, 0)) {
      setGameState("gameover")
      return
    }

    setCurrentPiece(piece)
    setNextPiece(next)
  }, [nextPiece])

  const lockPiece = useCallback(() => {
    if (!currentPieceRef.current) return

    const newBoard = placePiece(boardRef.current, currentPieceRef.current)
    const { newBoard: clearedBoard, linesCleared } = clearLines(newBoard)

    setBoard(clearedBoard)
    if (linesCleared > 0) {
      setLines((prev) => {
        const newLines = prev + linesCleared
        setLevel(getLevel(newLines))
        return newLines
      })
      setScore((prev) => prev + calculateScore(linesCleared, getLevel(lines + linesCleared)))
    }
    setCurrentPiece(null)
  }, [lines])

  const moveDown = useCallback(() => {
    if (!currentPieceRef.current || gameStateRef.current !== "playing") return

    if (isValidMove(boardRef.current, currentPieceRef.current, 0, 1)) {
      setCurrentPiece((prev) =>
        prev ? { ...prev, position: { ...prev.position, y: prev.position.y + 1 } } : null
      )
    } else {
      lockPiece()
    }
  }, [lockPiece])

  const moveLeft = useCallback(() => {
    if (!currentPieceRef.current || gameStateRef.current !== "playing") return
    if (isValidMove(boardRef.current, currentPieceRef.current, -1, 0)) {
      setCurrentPiece((prev) =>
        prev ? { ...prev, position: { ...prev.position, x: prev.position.x - 1 } } : null
      )
    }
  }, [])

  const moveRight = useCallback(() => {
    if (!currentPieceRef.current || gameStateRef.current !== "playing") return
    if (isValidMove(boardRef.current, currentPieceRef.current, 1, 0)) {
      setCurrentPiece((prev) =>
        prev ? { ...prev, position: { ...prev.position, x: prev.position.x + 1 } } : null
      )
    }
  }, [])

  const rotate = useCallback(() => {
    if (!currentPieceRef.current || gameStateRef.current !== "playing") return
    const rotated = rotatePiece(currentPieceRef.current)
    const testPiece: Piece = { ...currentPieceRef.current, shape: rotated }

    // Wall kick: try original, then left, right, left 2, right 2
    const kicks = [0, -1, 1, -2, 2]
    for (const kick of kicks) {
      if (isValidMove(boardRef.current, testPiece, kick, 0)) {
        setCurrentPiece((prev) =>
          prev
            ? {
                ...prev,
                shape: rotated,
                position: { ...prev.position, x: prev.position.x + kick },
              }
            : null
        )
        return
      }
    }
  }, [])

  const hardDrop = useCallback(() => {
    if (!currentPieceRef.current || gameStateRef.current !== "playing") return
    const ghostY = getGhostPosition(boardRef.current, currentPieceRef.current)
    setCurrentPiece((prev) =>
      prev
        ? { ...prev, position: { ...prev.position, y: prev.position.y + ghostY } }
        : null
    )
    // Use a slight delay so state updates before lock
    setTimeout(() => lockPiece(), 0)
  }, [lockPiece])

  const startGame = useCallback(() => {
    const newBoard = createEmptyBoard()
    setBoard(newBoard)
    setScore(0)
    setLines(0)
    setLevel(0)
    setCurrentPiece(null)
    setNextPiece(null)
    setGameState("playing")

    const first = getRandomPiece()
    const second = getRandomPiece()
    first.position = {
      x: Math.floor(BOARD_WIDTH / 2) - Math.floor(first.shape[0].length / 2),
      y: 0,
    }
    setCurrentPiece(first)
    setNextPiece(second)
  }, [])

  const togglePause = useCallback(() => {
    if (gameState === "playing") {
      setGameState("paused")
    } else if (gameState === "paused") {
      setGameState("playing")
    }
  }, [gameState])

  // Spawn new piece when current is null and game is playing
  useEffect(() => {
    if (gameState === "playing" && !currentPiece) {
      spawnPiece()
    }
  }, [currentPiece, gameState, spawnPiece])

  // Game loop
  useEffect(() => {
    if (gameState !== "playing") {
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current)
        gameLoopRef.current = null
      }
      return
    }

    const interval = getDropInterval(level)
    gameLoopRef.current = setInterval(moveDown, interval)

    return () => {
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current)
      }
    }
  }, [gameState, level, moveDown])

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameStateRef.current === "gameover" || gameStateRef.current === "idle") {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          startGame()
        }
        return
      }

      if (e.key === "p" || e.key === "Escape") {
        e.preventDefault()
        togglePause()
        return
      }

      if (gameStateRef.current !== "playing") return

      switch (e.key) {
        case "ArrowLeft":
        case "a":
          e.preventDefault()
          moveLeft()
          break
        case "ArrowRight":
        case "d":
          e.preventDefault()
          moveRight()
          break
        case "ArrowDown":
        case "s":
          e.preventDefault()
          moveDown()
          break
        case "ArrowUp":
        case "w":
          e.preventDefault()
          rotate()
          break
        case " ":
          e.preventDefault()
          hardDrop()
          break
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [moveLeft, moveRight, moveDown, rotate, hardDrop, startGame, togglePause])

  // Swipe gesture support
  useEffect(() => {
    let touchStartX = 0
    let touchStartY = 0
    let touchStartTime = 0

    const handleTouchStart = (e: TouchEvent) => {
      const touch = e.touches[0]
      touchStartX = touch.clientX
      touchStartY = touch.clientY
      touchStartTime = Date.now()
    }

    const handleTouchEnd = (e: TouchEvent) => {
      if (gameStateRef.current !== "playing") return
      const touch = e.changedTouches[0]
      const dx = touch.clientX - touchStartX
      const dy = touch.clientY - touchStartY
      const elapsed = Date.now() - touchStartTime

      // Tap detection (quick tap to rotate)
      if (Math.abs(dx) < 20 && Math.abs(dy) < 20 && elapsed < 200) {
        // Don't rotate on tap - use dedicated buttons instead
        return
      }

      const minSwipe = 30
      if (Math.abs(dx) > Math.abs(dy)) {
        if (dx > minSwipe) moveRight()
        else if (dx < -minSwipe) moveLeft()
      } else {
        if (dy > minSwipe) {
          if (dy > 80) hardDrop()
          else moveDown()
        }
      }
    }

    const boardEl = document.getElementById("tetris-board-area")
    if (boardEl) {
      boardEl.addEventListener("touchstart", handleTouchStart, { passive: true })
      boardEl.addEventListener("touchend", handleTouchEnd, { passive: true })
    }

    return () => {
      if (boardEl) {
        boardEl.removeEventListener("touchstart", handleTouchStart)
        boardEl.removeEventListener("touchend", handleTouchEnd)
      }
    }
  }, [moveLeft, moveRight, moveDown, hardDrop])

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
          TETRIS
        </h1>
        <span className="text-xs text-primary font-bold px-2 py-0.5 rounded bg-primary/10 border border-primary/20">
          v1.0
        </span>
      </div>

      {/* Game area */}
      <div className="flex flex-col md:flex-row items-start gap-4 md:gap-6">
        {/* Side panel - desktop left */}
        {!isMobile && (
          <div className="flex flex-col gap-6 w-32 pt-2">
            <ScoreDisplay score={score} level={level} lines={lines} />
          </div>
        )}

        {/* Board */}
        <div className="flex flex-col items-center gap-3">
          {/* Mobile score bar */}
          {isMobile && (
            <div className="flex items-center justify-between w-full px-1">
              <div className="flex flex-col">
                <span className="text-[10px] uppercase tracking-widest text-muted-foreground">Score</span>
                <span className="text-lg font-bold text-foreground tabular-nums">{score.toLocaleString()}</span>
              </div>
              <div className="flex flex-col items-center">
                <span className="text-[10px] uppercase tracking-widest text-muted-foreground">Level</span>
                <span className="text-lg font-bold text-primary tabular-nums">{level}</span>
              </div>
              <div className="flex flex-col items-end">
                <span className="text-[10px] uppercase tracking-widest text-muted-foreground">Lines</span>
                <span className="text-lg font-bold text-foreground tabular-nums">{lines}</span>
              </div>
            </div>
          )}

          <div id="tetris-board-area" className="relative touch-none">
            <TetrisBoard board={board} currentPiece={currentPiece} cellSize={cellSize} />

            {/* Overlay states */}
            {gameState === "idle" && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/80 backdrop-blur-sm rounded-lg z-10">
                <button
                  onClick={startGame}
                  className="flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-primary-foreground font-bold text-sm uppercase tracking-wider hover:opacity-90 transition-opacity"
                >
                  <Play className="w-4 h-4" />
                  Start Game
                </button>
                {!isMobile && (
                  <p className="mt-4 text-xs text-muted-foreground text-center leading-relaxed">
                    Arrow keys to move<br />
                    Up to rotate / Space to drop<br />
                    P to pause
                  </p>
                )}
              </div>
            )}

            {gameState === "paused" && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/80 backdrop-blur-sm rounded-lg z-10">
                <span className="text-xl font-bold text-foreground mb-4 uppercase tracking-widest">Paused</span>
                <button
                  onClick={togglePause}
                  className="flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-primary-foreground font-bold text-sm uppercase tracking-wider hover:opacity-90 transition-opacity"
                >
                  <Play className="w-4 h-4" />
                  Resume
                </button>
              </div>
            )}

            {gameState === "gameover" && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/90 backdrop-blur-sm rounded-lg z-10">
                <span className="text-xl font-bold text-destructive mb-1 uppercase tracking-widest">Game Over</span>
                <span className="text-sm text-muted-foreground mb-4">
                  Score: {score.toLocaleString()}
                </span>
                <button
                  onClick={startGame}
                  className="flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-primary-foreground font-bold text-sm uppercase tracking-wider hover:opacity-90 transition-opacity"
                >
                  <RotateCcw className="w-4 h-4" />
                  Play Again
                </button>
              </div>
            )}
          </div>

          {/* Controls row */}
          <div className="flex items-center gap-2">
            {gameState === "playing" && (
              <button
                onClick={togglePause}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-secondary text-secondary-foreground text-xs uppercase tracking-wider font-bold hover:bg-accent hover:text-accent-foreground transition-colors"
              >
                <Pause className="w-3.5 h-3.5" />
                Pause
              </button>
            )}
            {gameState === "paused" && (
              <button
                onClick={togglePause}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs uppercase tracking-wider font-bold hover:opacity-90 transition-opacity"
              >
                <Play className="w-3.5 h-3.5" />
                Resume
              </button>
            )}
          </div>
        </div>

        {/* Side panel - desktop right / mobile next piece */}
        <div className={`flex flex-col gap-4 ${isMobile ? "hidden" : "w-32 pt-2"}`}>
          <NextPiece piece={nextPiece} />
        </div>
      </div>

      {/* Mobile: Next piece + Touch controls */}
      {isMobile && (
        <div className="flex flex-col items-center gap-3 w-full">
          <NextPiece piece={nextPiece} />
          {(gameState === "playing" || gameState === "paused") && (
            <TouchControls
              onMoveLeft={moveLeft}
              onMoveRight={moveRight}
              onMoveDown={moveDown}
              onRotate={rotate}
              onHardDrop={hardDrop}
            />
          )}
        </div>
      )}
    </div>
  )
}
