"use client"

import { type Piece } from "@/lib/tetris"

interface NextPieceProps {
  piece: Piece | null
}

export function NextPiece({ piece }: NextPieceProps) {
  if (!piece) return null

  const size = 18

  return (
    <div className="flex flex-col gap-2">
      <span className="text-xs uppercase tracking-widest text-muted-foreground">Next</span>
      <div className="flex items-center justify-center rounded-lg border border-border bg-card p-3">
        <div className="grid gap-[1px]"
          style={{
            gridTemplateColumns: `repeat(${piece.shape[0].length}, ${size}px)`,
          }}
        >
          {piece.shape.map((row, rowIndex) =>
            row.map((cell, colIndex) => (
              <div
                key={`${rowIndex}-${colIndex}`}
                className="rounded-[2px]"
                style={{
                  width: size,
                  height: size,
                  backgroundColor: cell ? piece.color : "transparent",
                  boxShadow: cell
                    ? `inset 0 1px 0 0 ${piece.color}66, 0 0 4px ${piece.color}30`
                    : "none",
                  border: cell ? `1px solid ${piece.color}55` : "none",
                }}
              />
            ))
          )}
        </div>
      </div>
    </div>
  )
}
