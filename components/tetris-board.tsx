"use client"

import { BOARD_WIDTH, BOARD_HEIGHT, type Board, type Piece, getGhostPosition } from "@/lib/tetris"

interface TetrisBoardProps {
  board: Board
  currentPiece: Piece | null
  cellSize: number
}

export function TetrisBoard({ board, currentPiece, cellSize }: TetrisBoardProps) {
  const ghostY = currentPiece ? getGhostPosition(board, currentPiece) : 0

  const renderCell = (row: number, col: number) => {
    let color = board[row][col]
    let isGhost = false
    let isActive = false

    if (currentPiece) {
      const pieceRow = row - currentPiece.position.y
      const pieceCol = col - currentPiece.position.x
      if (
        pieceRow >= 0 &&
        pieceRow < currentPiece.shape.length &&
        pieceCol >= 0 &&
        pieceCol < currentPiece.shape[0].length
      ) {
        if (currentPiece.shape[pieceRow][pieceCol]) {
          color = currentPiece.color
          isActive = true
        }
      }

      const ghostRow = row - (currentPiece.position.y + ghostY)
      const ghostCol = col - currentPiece.position.x
      if (
        !isActive &&
        !color &&
        ghostRow >= 0 &&
        ghostRow < currentPiece.shape.length &&
        ghostCol >= 0 &&
        ghostCol < currentPiece.shape[0].length
      ) {
        if (currentPiece.shape[ghostRow][ghostCol]) {
          isGhost = true
          color = currentPiece.color
        }
      }
    }

    return (
      <div
        key={`${row}-${col}`}
        className="relative"
        style={{
          width: cellSize,
          height: cellSize,
        }}
      >
        <div
          className="absolute inset-[1px] rounded-[2px] transition-colors duration-75"
          style={{
            backgroundColor: color
              ? isGhost
                ? `${color}20`
                : color
              : "hsl(var(--muted))",
            boxShadow: color && !isGhost
              ? `inset 0 1px 0 0 ${color}66, inset 0 -1px 0 0 ${color}33, 0 0 6px ${color}40`
              : "none",
            border: isGhost
              ? `1px dashed ${color}50`
              : color
                ? `1px solid ${color}55`
                : "1px solid hsl(var(--border))",
          }}
        />
      </div>
    )
  }

  return (
    <div
      className="relative rounded-lg border border-border bg-card overflow-hidden"
      style={{
        width: BOARD_WIDTH * cellSize + 2,
        height: BOARD_HEIGHT * cellSize + 2,
        padding: 1,
      }}
    >
      <div
        className="grid"
        style={{
          gridTemplateColumns: `repeat(${BOARD_WIDTH}, ${cellSize}px)`,
          gridTemplateRows: `repeat(${BOARD_HEIGHT}, ${cellSize}px)`,
        }}
      >
        {Array.from({ length: BOARD_HEIGHT }, (_, row) =>
          Array.from({ length: BOARD_WIDTH }, (_, col) => renderCell(row, col))
        )}
      </div>
    </div>
  )
}
