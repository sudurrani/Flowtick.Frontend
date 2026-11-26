import type { ChartData, ChartOptions } from 'chart.js'
import '../../lib/chartSetup'
import { chartPalettes, type ChartKind, type ChartPalette, type Series } from './dashboardData'

export type AnyChartData = ChartData<ChartKind>
export type AnyChartOptions = ChartOptions<ChartKind>

const isCircular = (kind: ChartKind) => kind === 'pie' || kind === 'doughnut' || kind === 'polarArea'

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Datasets for any chart kind, coloured from a palette. Shared by the mini cards and the builder preview. */
export function buildChartData(kind: ChartKind, series: Series, palette: ChartPalette, label: string): AnyChartData {
  const colors = chartPalettes[palette].colors
  const perPoint = series.labels.map((_, i) => colors[i % colors.length])
  const main = colors[0]

  let dataset: Record<string, unknown>
  if (isCircular(kind)) {
    dataset = { label, data: series.values, backgroundColor: perPoint, borderWidth: 2, borderColor: '#fff', hoverOffset: 3 }
  } else if (kind === 'line') {
    dataset = {
      label,
      data: series.values,
      borderColor: main,
      backgroundColor: `${main}22`,
      pointBackgroundColor: main,
      tension: 0.4,
      fill: true,
    }
  } else if (kind === 'radar') {
    dataset = { label, data: series.values, borderColor: main, backgroundColor: `${main}33`, pointBackgroundColor: main, borderWidth: 2 }
  } else {
    // bar
    dataset = { label, data: series.values, backgroundColor: palette === 'multi' ? perPoint : main, borderRadius: 4, borderSkipped: false }
  }

  return { labels: series.labels, datasets: [dataset] } as unknown as AnyChartData
}

/** Options per chart kind. `mini` is the small card version (legend on the right for circular charts). */
export function buildChartOptions(kind: ChartKind, mini: boolean): AnyChartOptions {
  const circular = isCircular(kind)
  const tick = { font: { size: mini ? 9 : 10 } }
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    animation: prefersReducedMotion() ? false : undefined,
    plugins: {
      legend: circular && mini ? { display: true, position: 'right', labels: { boxWidth: 8, font: { size: 10 }, padding: 6 } } : { display: false },
      // Pie, donut and polar charts: show the share next to the value ("Done: 87 (51%)").
      ...(circular
        ? {
            tooltip: {
              callbacks: {
                title: () => '',
                label: (ctx: { label: string; raw: unknown; dataset: { data: unknown[] } }) => {
                  const total = ctx.dataset.data.reduce<number>((sum, v) => sum + Number(v), 0)
                  const value = Number(ctx.raw)
                  const share = total === 0 ? 0 : Math.round((value / total) * 100)
                  return ` ${ctx.label}: ${value} (${share}%)`
                },
              },
            },
          }
        : {}),
    },
    ...(circular || kind === 'radar'
      ? {}
      : {
          scales: {
            x: { grid: { display: false }, ticks: tick },
            y: { ticks: tick },
          },
        }),
    ...(kind === 'doughnut' ? { cutout: '60%' } : {}),
  }
  return options as unknown as AnyChartOptions
}

export const chartKindIcon: Record<ChartKind, string> = {
  bar: 'bi-bar-chart-fill',
  line: 'bi-graph-up',
  pie: 'bi-pie-chart-fill',
  doughnut: 'bi-circle-half',
  radar: 'bi-hexagon',
  polarArea: 'bi-bullseye',
}
