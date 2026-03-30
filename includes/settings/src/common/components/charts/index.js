/**
 * Chart Components Index
 * 
 * This module exports all chart-related components for the settings framework.
 * Charts are built on Chart.js and react-chartjs-2.
 * 
 * @example
 * import { BarChart, LineChart, StatCard, DateRangePicker } from '@/common/components/charts'
 */

// Chart setup and utilities
export {
  chartColors,
  getColor,
  getPaletteColor,
  getPaletteColors,
  getChartColor,
  withAlpha,
  isDarkMode,
  formatNumber,
  formatCurrency,
  formatPercent,
  getDefaultOptions,
  ChartJS,
} from './chart-setup'

// Container and layout components
export {
  ChartContainer,
  ChartToolbar,
  ChartToolbarButton,
} from './chart-container'

// Chart components
export { BarChart } from './bar-chart'
export { LineChart } from './line-chart'
export { DoughnutChart } from './doughnut-chart'

// Stat cards
export {
  StatCard,
  StatCardGrid,
  ComparisonCard,
} from './stat-cards'

// Date range picker
export {
  DateRangePicker,
  SimpleDateRangePicker,
} from './date-range-picker'

