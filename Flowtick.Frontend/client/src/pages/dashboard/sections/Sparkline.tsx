interface SparklineProps {
  values: number[]
  className?: string
}

const W = 84
const H = 28
const PAD = 2

// A tiny trend line drawn as SVG (lighter than a chart canvas, one per metric card).
// Decorative: the card already states the value and the change as text.
export function Sparkline({ values, className }: SparklineProps) {
  if (values.length < 2) return null
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  const step = (W - PAD * 2) / (values.length - 1)
  const points = values.map((v, i) => [PAD + i * step, H - PAD - ((v - min) / span) * (H - PAD * 2)] as const)
  const line = points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')
  const area = `${line} L${points[points.length - 1][0].toFixed(1)} ${H} L${points[0][0].toFixed(1)} ${H} Z`
  const [lastX, lastY] = points[points.length - 1]

  return (
    <svg className={className} viewBox={`0 0 ${W} ${H}`} width={W} height={H} aria-hidden="true" focusable="false">
      <path d={area} className="dash-spark__area" />
      <path d={line} className="dash-spark__line" fill="none" />
      <circle cx={lastX} cy={lastY} r="2" className="dash-spark__dot" />
    </svg>
  )
}
