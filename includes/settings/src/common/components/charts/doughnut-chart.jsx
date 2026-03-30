/**
 * Doughnut/Pie Chart Component
 * 
 * A flexible doughnut or pie chart component using Chart.js.
 * Supports legends, custom colors, and center text.
 */
import React, { useMemo } from 'react'
import { Doughnut, Pie } from 'react-chartjs-2'
import {
  chartColors,
  getColor,
  getPaletteColors,
  isDarkMode,
  formatNumber,
  formatPercent,
} from './chart-setup'

/**
 * DoughnutChart Component
 * 
 * @param {Object} props
 * @param {Array} props.labels - Labels for each segment
 * @param {Array} props.data - Data values for each segment
 * @param {Array} props.colors - Custom colors for segments (optional)
 * @param {boolean} props.showLegend - Whether to show the legend
 * @param {string} props.legendPosition - Legend position: 'top', 'bottom', 'left', 'right'
 * @param {boolean} props.pie - Whether to render as pie chart (no center cutout)
 * @param {number} props.cutout - Cutout percentage for doughnut (0-100)
 * @param {Function} props.formatValue - Custom value formatter for tooltips
 * @param {boolean} props.showPercentage - Whether to show percentage in tooltip
 * @param {Object} props.centerText - Center text configuration: { title, value }
 * @param {Object} props.options - Additional Chart.js options to merge
 */
export function DoughnutChart({
  labels = [],
  data = [],
  colors,
  showLegend = true,
  legendPosition = 'right',
  pie = false,
  cutout = 70,
  formatValue = (v) => formatNumber(v),
  showPercentage = true,
  centerText,
  options: customOptions = {},
}) {
  const dark = isDarkMode()
  const ChartComponent = pie ? Pie : Doughnut

  const chartData = useMemo(() => {
    const segmentColors = colors || getPaletteColors(data.length, dark)
    
    return {
      labels,
      datasets: [
        {
          data,
          backgroundColor: segmentColors,
          borderColor: dark ? 'rgb(31, 41, 55)' : 'rgb(255, 255, 255)',
          borderWidth: 2,
          hoverOffset: 8,
        },
      ],
    }
  }, [labels, data, colors, dark])

  const options = useMemo(() => {
    const total = data.reduce((a, b) => a + b, 0)
    
    return {
      responsive: true,
      maintainAspectRatio: false,
      cutout: pie ? 0 : `${cutout}%`,
      plugins: {
        legend: {
          display: showLegend,
          position: legendPosition,
          labels: {
            color: getColor(chartColors.text, dark),
            usePointStyle: true,
            padding: 16,
            font: {
              size: 12,
            },
          },
        },
        tooltip: {
          backgroundColor: dark ? 'rgb(31, 41, 55)' : 'rgb(255, 255, 255)',
          titleColor: dark ? 'rgb(229, 231, 235)' : 'rgb(17, 24, 39)',
          bodyColor: dark ? 'rgb(156, 163, 175)' : 'rgb(107, 114, 128)',
          borderColor: dark ? 'rgb(55, 65, 81)' : 'rgb(229, 231, 235)',
          borderWidth: 1,
          padding: 12,
          cornerRadius: 8,
          callbacks: {
            label: (context) => {
              const value = context.parsed
              const label = context.label || ''
              const formattedValue = formatValue(value)
              
              if (showPercentage && total > 0) {
                const percentage = formatPercent((value / total) * 100)
                return `${label}: ${formattedValue} (${percentage})`
              }
              
              return `${label}: ${formattedValue}`
            },
          },
        },
      },
      ...customOptions,
    }
  }, [data, dark, pie, cutout, showLegend, legendPosition, formatValue, showPercentage, customOptions])

  return (
    <div className="relative h-full w-full overflow-hidden">
      <ChartComponent data={chartData} options={options} />
      
      {/* Center Text (for doughnut only) */}
      {!pie && centerText && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          {centerText.title && (
            <span className="text-xs text-neutral-500 dark:text-neutral-400">
              {centerText.title}
            </span>
          )}
          {centerText.value && (
            <span className="text-2xl font-bold text-neutral-900 dark:text-white">
              {centerText.value}
            </span>
          )}
        </div>
      )}
    </div>
  )
}

export default DoughnutChart

