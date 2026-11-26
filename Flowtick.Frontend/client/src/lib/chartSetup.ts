import {
  ArcElement,
  BarController,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  DoughnutController,
  Filler,
  Legend,
  LineController,
  LineElement,
  LinearScale,
  PieController,
  PointElement,
  PolarAreaController,
  RadarController,
  RadialLinearScale,
  Tooltip,
} from 'chart.js'

// Chart.js only ships what is registered, so list exactly the chart types the dashboard uses:
// bar, line, pie, doughnut, radar and polar area (the six the Chart Builder offers).
ChartJS.register(
  ArcElement,
  BarController,
  BarElement,
  CategoryScale,
  DoughnutController,
  Filler,
  Legend,
  LineController,
  LineElement,
  LinearScale,
  PieController,
  PointElement,
  PolarAreaController,
  RadarController,
  RadialLinearScale,
  Tooltip,
)

ChartJS.defaults.font.family = "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif"
ChartJS.defaults.font.size = 10
ChartJS.defaults.color = '#526074'

// Look shared by every chart: very light grid, no axis line, compact dark tooltips.
ChartJS.defaults.scale.grid.color = 'rgba(15, 23, 42, 0.05)'
// `border` exists on axes at runtime (Chart.js 4) but is missing from the bundled scale typings.
;(ChartJS.defaults.scale as unknown as { border: { display: boolean } }).border.display = false
ChartJS.defaults.plugins.tooltip.backgroundColor = '#0f172a'
ChartJS.defaults.plugins.tooltip.padding = 8
ChartJS.defaults.plugins.tooltip.cornerRadius = 6
ChartJS.defaults.plugins.tooltip.caretSize = 5
ChartJS.defaults.plugins.tooltip.boxPadding = 4
ChartJS.defaults.plugins.tooltip.titleFont = { size: 11, weight: 600 }
ChartJS.defaults.plugins.tooltip.bodyFont = { size: 11 }
