"use client"

interface ScoreDisplayProps {
  score: number
  level: number
  lines: number
}

export function ScoreDisplay({ score, level, lines }: ScoreDisplayProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <span className="text-xs uppercase tracking-widest text-muted-foreground">Score</span>
        <span className="text-2xl font-bold text-foreground tabular-nums">{score.toLocaleString()}</span>
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-xs uppercase tracking-widest text-muted-foreground">Level</span>
        <span className="text-xl font-bold text-primary tabular-nums">{level}</span>
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-xs uppercase tracking-widest text-muted-foreground">Lines</span>
        <span className="text-xl font-bold text-foreground tabular-nums">{lines}</span>
      </div>
    </div>
  )
}
