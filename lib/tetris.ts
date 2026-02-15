export const BOARD_WIDTH = 10
export const BOARD_HEIGHT = 20
export const CELL_SIZE = 28

export type CellColor = string | null
export type Board = CellColor[][]

export interface Position {
  x: number
  y: number
}

export interface Piece {
  shape: number[][]
  color: string
  position: Position
}

export const TETROMINOS: Record<string, { shape: number[][]; color: string }> = {
  I: {
    shape: [
      [0, 0, 0, 0],
      [1, 1, 1, 1],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
    color: '#22d3ee',
  },
  O: {
    shape: [
      [1, 1],
      [1, 1],
    ],
    color: '#facc15',
  },
  T: {
    shape: [
      [0, 1, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
    color: '#a78bfa',
  },
  S: {
    shape: [
      [0, 1, 1],
      [1, 1, 0],
      [0, 0, 0],
    ],
    color: '#4ade80',
  },
  Z: {
    shape: [
      [1, 1, 0],
      [0, 1, 1],
      [0, 0, 0],
    ],
    color: '#f87171',
  },
  J: {
    shape: [
      [1, 0, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
    color: '#60a5fa',
  },
  L: {
    shape: [
      [0, 0, 1],
      [1, 1, 1],
      [0, 0, 0],
    ],
    color: '#fb923c',
  },
}

const PIECE_KEYS = Object.keys(TETROMINOS)

export function createEmptyBoard(): Board {
  return Array.from({ length: BOARD_HEIGHT }, () =>
    Array.from({ length: BOARD_WIDTH }, () => null)
  )
}

export function getRandomPiece(): Piece {
  const key = PIECE_KEYS[Math.floor(Math.random() * PIECE_KEYS.length)]
  const tetromino = TETROMINOS[key]
  return {
    shape: tetromino.shape.map((row) => [...row]),
    color: tetromino.color,
    position: {
      x: Math.floor(BOARD_WIDTH / 2) - Math.floor(tetromino.shape[0].length / 2),
      y: 0,
    },
  }
}

export function isValidMove(board: Board, piece: Piece, offsetX: number, offsetY: number): boolean {
  for (let row = 0; row < piece.shape.length; row++) {
    for (let col = 0; col < piece.shape[row].length; col++) {
      if (piece.shape[row][col]) {
        const newX = piece.position.x + col + offsetX
        const newY = piece.position.y + row + offsetY
        if (newX < 0 || newX >= BOARD_WIDTH || newY >= BOARD_HEIGHT) return false
        if (newY >= 0 && board[newY][newX]) return false
      }
    }
  }
  return true
}

export function rotatePiece(piece: Piece): number[][] {
  const rows = piece.shape.length
  const cols = piece.shape[0].length
  const rotated: number[][] = Array.from({ length: cols }, () =>
    Array.from({ length: rows }, () => 0)
  )
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      rotated[col][rows - 1 - row] = piece.shape[row][col]
    }
  }
  return rotated
}

export function placePiece(board: Board, piece: Piece): Board {
  const newBoard = board.map((row) => [...row])
  for (let row = 0; row < piece.shape.length; row++) {
    for (let col = 0; col < piece.shape[row].length; col++) {
      if (piece.shape[row][col]) {
        const boardY = piece.position.y + row
        const boardX = piece.position.x + col
        if (boardY >= 0 && boardY < BOARD_HEIGHT && boardX >= 0 && boardX < BOARD_WIDTH) {
          newBoard[boardY][boardX] = piece.color
        }
      }
    }
  }
  return newBoard
}

export function clearLines(board: Board): { newBoard: Board; linesCleared: number } {
  const newBoard = board.filter((row) => row.some((cell) => cell === null))
  const linesCleared = BOARD_HEIGHT - newBoard.length
  const emptyRows = Array.from({ length: linesCleared }, () =>
    Array.from({ length: BOARD_WIDTH }, () => null)
  )
  return { newBoard: [...emptyRows, ...newBoard] as Board, linesCleared }
}

export function getGhostPosition(board: Board, piece: Piece): number {
  let ghostY = 0
  while (isValidMove(board, piece, 0, ghostY + 1)) {
    ghostY++
  }
  return ghostY
}

export function calculateScore(linesCleared: number, level: number): number {
  const points = [0, 100, 300, 500, 800]
  return (points[linesCleared] || 0) * (level + 1)
}

export function getLevel(totalLines: number): number {
  return Math.floor(totalLines / 10)
}

export function getDropInterval(level: number): number {
  return Math.max(100, 1000 - level * 80)
}
