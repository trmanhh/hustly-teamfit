export function ScoreRing({ score }: { score: number }) {
  const radius = 22
  const circumference = 2 * Math.PI * radius
  const offset = circumference * (1 - score / 100)
  const stroke = score >= 80 ? "var(--coral)" : score >= 60 ? "var(--teal)" : "var(--muted-foreground)"

  return (
    <div
      className="relative flex size-14 shrink-0 items-center justify-center"
      role="img"
      aria-label={`Độ tương thích ${score}%`}
    >
      <svg viewBox="0 0 52 52" className="size-14 -rotate-90" aria-hidden="true">
        <circle cx="26" cy="26" r={radius} fill="none" stroke="var(--muted)" strokeWidth="5" />
        <circle
          cx="26"
          cy="26"
          r={radius}
          fill="none"
          stroke={stroke}
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-[stroke-dashoffset] duration-700"
        />
      </svg>
      <span className="absolute font-mono text-sm font-semibold">
        {score}
        <span className="text-[10px] text-muted-foreground">%</span>
      </span>
    </div>
  )
}
