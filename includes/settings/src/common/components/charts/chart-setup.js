/**
 * Chart.js Setup and Configuration
 * 
 * This file configures Chart.js with all required components and provides
 * color palettes and utility functions for consistent chart styling.
 */
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  TimeScale,
} from 'chart.js'
import 'chartjs-adapter-date-fns'

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  TimeScale
)

/**
 * Color Palettes
 * 
 * Provides consistent color schemes for charts with dark mode support.
 */
export const chartColors = {
  // Primary colors for main data series
  primary: {
    light: 'rgb(99, 102, 241)',   // Indigo
    dark: 'rgb(129, 140, 248)',
  },
  
  // Secondary colors for comparison data
  secondary: {
    light: 'rgb(34, 197, 94)',    // Green
    dark: 'rgb(74, 222, 128)',
  },
  
  // Tertiary colors for additional series
  tertiary: {
    light: 'rgb(249, 115, 22)',   // Orange
    dark: 'rgb(251, 146, 60)',
  },
  
  // Multi-color palette for pie/doughnut charts
  // Dark mode colors use 300-400 range (much brighter) for visibility on dark backgrounds
  palette: [
    { light: 'rgb(99, 102, 241)', dark: 'rgb(209, 213, 219)' },   // Indigo-500 : Gray-300 (light grey default)
    { light: 'rgb(34, 197, 94)', dark: 'rgb(134, 239, 172)' },   // Green-500 : Green-300 (brighter)
    { light: 'rgb(249, 115, 22)', dark: 'rgb(253, 224, 71)' },   // Orange-500 : Yellow-300 (brighter)
    { light: 'rgb(236, 72, 153)', dark: 'rgb(249, 168, 212)' },  // Pink-500 : Pink-300 (brighter)
    { light: 'rgb(14, 165, 233)', dark: 'rgb(125, 211, 252)' },  // Sky-500 : Sky-300 (brighter)
    { light: 'rgb(168, 85, 247)', dark: 'rgb(196, 181, 253)' },  // Purple-500 : Purple-300 (brighter)
    { light: 'rgb(234, 179, 8)', dark: 'rgb(253, 230, 138)' },   // Yellow-500 : Yellow-300 (brighter)
    { light: 'rgb(239, 68, 68)', dark: 'rgb(252, 165, 165)' },    // Red-500 : Red-300 (brighter)
  ],
  
  // Grid and text colors
  grid: {
    light: 'rgb(229, 231, 235)',
    dark: 'rgb(55, 65, 81)',
  },
  text: {
    light: 'rgb(107, 114, 128)',
    dark: 'rgb(156, 163, 175)',
  },
  background: {
    light: 'rgb(255, 255, 255)',
    dark: 'rgb(31, 41, 55)',
  },
}

/**
 * Get color based on dark mode preference
 */
export function getColor(colorObj, isDark = false) {
  return isDark ? colorObj.dark : colorObj.light
}

/**
 * Get palette color at index with dark mode support
 */
export function getPaletteColor(index, isDark = false) {
  const color = chartColors.palette[index % chartColors.palette.length]
  return isDark ? color.dark : color.light
}

/**
 * Get chart color (alias for getPaletteColor for consistency)
 */
export function getChartColor(index, isDark = false) {
  return getPaletteColor(index, isDark)
}

/**
 * Generate an array of palette colors
 */
export function getPaletteColors(count, isDark = false) {
  return Array.from({ length: count }, (_, i) => getPaletteColor(i, isDark))
}

/**
 * Add alpha transparency to a color
 */
export function withAlpha(color, alpha) {
  // Handle rgb() format
  if (color.startsWith('rgb(')) {
    return color.replace('rgb(', 'rgba(').replace(')', `, ${alpha})`)
  }
  // Handle rgba() format - replace existing alpha
  if (color.startsWith('rgba(')) {
    return color.replace(/,\s*[\d.]+\)$/, `, ${alpha})`)
  }
  // Handle hex format
  if (color.startsWith('#')) {
    const r = parseInt(color.slice(1, 3), 16)
    const g = parseInt(color.slice(3, 5), 16)
    const b = parseInt(color.slice(5, 7), 16)
    return `rgba(${r}, ${g}, ${b}, ${alpha})`
  }
  return color
}

/**
 * Check if dark mode is active
 */
export function isDarkMode() {
  if (typeof window === 'undefined') return false
  return document.documentElement.classList.contains('dark')
}

/**
 * Format number with locale-aware separators
 */
export function formatNumber(value, options = {}) {
  const { decimals = 0, locale = 'en-US' } = options
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value)
}

/**
 * Format currency
 */
export function formatCurrency(value, options = {}) {
  const { currency = 'USD', locale = 'en-US' } = options
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).format(value)
}

/**
 * Format percentage
 */
export function formatPercent(value, options = {}) {
  const { decimals = 1, locale = 'en-US' } = options
  return new Intl.NumberFormat(locale, {
    style: 'percent',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value / 100)
}

/**
 * Default chart options factory
 */
export function getDefaultOptions(isDark = false) {
  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: isDark ? 'rgb(31, 41, 55)' : 'rgb(255, 255, 255)',
        titleColor: isDark ? 'rgb(229, 231, 235)' : 'rgb(17, 24, 39)',
        bodyColor: isDark ? 'rgb(156, 163, 175)' : 'rgb(107, 114, 128)',
        borderColor: isDark ? 'rgb(55, 65, 81)' : 'rgb(229, 231, 235)',
        borderWidth: 1,
        padding: 12,
        cornerRadius: 8,
      },
    },
    scales: {
      x: {
        grid: {
          color: getColor(chartColors.grid, isDark),
          drawBorder: false,
        },
        ticks: {
          color: getColor(chartColors.text, isDark),
        },
      },
      y: {
        grid: {
          color: getColor(chartColors.grid, isDark),
          drawBorder: false,
        },
        ticks: {
          color: getColor(chartColors.text, isDark),
        },
      },
    },
  }
}

export { ChartJS }

