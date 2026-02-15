"use client"

import { ArrowDown, ArrowLeft, ArrowRight, RotateCw, ChevronsDown } from "lucide-react"

interface TouchControlsProps {
  onMoveLeft: () => void
  onMoveRight: () => void
  onMoveDown: () => void
  onRotate: () => void
  onHardDrop: () => void
}

export function TouchControls({
  onMoveLeft,
  onMoveRight,
  onMoveDown,
  onRotate,
  onHardDrop,
}: TouchControlsProps) {
  return (
    <div className="flex items-center justify-between gap-4 w-full max-w-sm mx-auto mt-4 select-none">
      <div className="flex gap-2">
        <button
          onTouchStart={(e) => { e.preventDefault(); onMoveLeft() }}
          onMouseDown={onMoveLeft}
          className="flex items-center justify-center w-14 h-14 rounded-xl bg-secondary text-secondary-foreground active:bg-accent active:text-accent-foreground transition-colors"
          aria-label="Move left"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <button
          onTouchStart={(e) => { e.preventDefault(); onMoveDown() }}
          onMouseDown={onMoveDown}
          className="flex items-center justify-center w-14 h-14 rounded-xl bg-secondary text-secondary-foreground active:bg-accent active:text-accent-foreground transition-colors"
          aria-label="Move down"
        >
          <ArrowDown className="w-6 h-6" />
        </button>
        <button
          onTouchStart={(e) => { e.preventDefault(); onMoveRight() }}
          onMouseDown={onMoveRight}
          className="flex items-center justify-center w-14 h-14 rounded-xl bg-secondary text-secondary-foreground active:bg-accent active:text-accent-foreground transition-colors"
          aria-label="Move right"
        >
          <ArrowRight className="w-6 h-6" />
        </button>
      </div>
      <div className="flex gap-2">
        <button
          onTouchStart={(e) => { e.preventDefault(); onRotate() }}
          onMouseDown={onRotate}
          className="flex items-center justify-center w-14 h-14 rounded-xl bg-secondary text-secondary-foreground active:bg-accent active:text-accent-foreground transition-colors"
          aria-label="Rotate"
        >
          <RotateCw className="w-6 h-6" />
        </button>
        <button
          onTouchStart={(e) => { e.preventDefault(); onHardDrop() }}
          onMouseDown={onHardDrop}
          className="flex items-center justify-center w-14 h-14 rounded-xl bg-primary text-primary-foreground active:opacity-80 transition-colors"
          aria-label="Hard drop"
        >
          <ChevronsDown className="w-6 h-6" />
        </button>
      </div>
    </div>
  )
}
