/**
 * Line Chart Component
 * 
 * A flexible line chart component using Chart.js.
 * Supports area fill, multiple datasets, and time-based x-axis.
 */
import React, { useMemo, useState, useEffect } from 'react'
import { Line } from 'react-chartjs-2'
import {
  chartColors,
  getColor,
  getPaletteColors,
  getChartColor,
  withAlpha,
  isDarkMode,
  getDefaultOptions,
  formatNumber,
} from './chart-setup'

/**
 * LineChart Component
 * 
 * @param {Object} props
 * @param {Array} props.labels - Labels for x-axis
 * @param {Array} props.datasets - Array of dataset objects: { label, data, color?, fill? }
 * @param {boolean} props.showLegend - Whether to show the legend
 * @param {boolean} props.showGrid - Whether to show grid lines
 * @param {boolean} props.fill - Whether to fill area under line (can be overridden per dataset)
 * @param {boolean} props.smooth - Whether to use smooth curves
 * @param {boolean} props.showPoints - Whether to show data points
 * @param {string} props.timeUnit - Time unit for x-axis (day, week, month, year)
 * @param {Function} props.formatValue - Custom value formatter for tooltips
 * @param {string} props.yAxisLabel - Label for y-axis
 * @param {string} props.xAxisLabel - Label for x-axis
 * @param {Object} props.options - Additional Chart.js options to merge
 */
export function LineChart({
  labels = [],
  datasets = [],
  showLegend = false,
  showGrid = true,
  fill = false,
  smooth = true,
  showPoints = true,
  timeUnit,
  formatValue = (v) => formatNumber(v),
  yAxisLabel,
  xAxisLabel,
  options: customOptions = {},
}) {
  // Watch for dark mode changes dynamically
  const [dark, setDark] = useState(isDarkMode())
  
  useEffect(() => {
    const observer = new MutationObserver(() => {
      setDark(isDarkMode())
    })
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    })
    return () => observer.disconnect()
  }, [])

  const data = useMemo(() => {
    return {
      labels,
      datasets: datasets.map((ds, index) => {
        // Use provided color or get from palette
        const baseColor = ds.color || ds.borderColor || getChartColor(index, dark)
        const shouldFill = ds.fill ?? fill
        
        return {
          label: ds.label || `Dataset ${index + 1}`,
          data: ds.data,
          borderColor: ds.borderColor || baseColor,
          backgroundColor: shouldFill 
            ? withAlpha(baseColor, 0.1)
            : 'transparent',
          fill: shouldFill,
          tension: smooth ? 0.4 : 0,
          pointRadius: showPoints ? (ds.pointRadius ?? 4) : 0,
          pointHoverRadius: showPoints ? (ds.pointHoverRadius ?? 6) : 0,
          pointBackgroundColor: baseColor,
          pointBorderColor: dark ? 'rgb(31, 41, 55)' : 'rgb(255, 255, 255)',
          pointBorderWidth: 2,
          borderWidth: ds.borderWidth ?? 2,
        }
      }),
    }
  }, [labels, datasets, dark, fill, smooth, showPoints])

  const options = useMemo(() => {
    const baseOptions = getDefaultOptions(dark)
    
    const xAxisConfig = timeUnit 
      ? {
          type: 'time',
          time: {
            unit: timeUnit,
            displayFormats: {
              day: 'MMM d',
              week: 'MMM d',
              month: 'MMM yyyy',
              year: 'yyyy',
            },
          },
          ...baseOptions.scales.x,
          grid: {
            ...baseOptions.scales.x.grid,
            display: showGrid,
          },
          title: {
            display: !!xAxisLabel,
            text: xAxisLabel,
            color: getColor(chartColors.text, dark),
          },
        }
      : {
          ...baseOptions.scales.x,
          grid: {
            ...baseOptions.scales.x.grid,
            display: showGrid,
          },
          title: {
            display: !!xAxisLabel,
            text: xAxisLabel,
            color: getColor(chartColors.text, dark),
          },
        }
    
    return {
      ...baseOptions,
      plugins: {
        ...baseOptions.plugins,
        legend: {
          display: showLegend,
          position: 'top',
          labels: {
            color: getColor(chartColors.text, dark),
            usePointStyle: true,
            padding: 16,
          },
        },
        tooltip: {
          ...baseOptions.plugins.tooltip,
          callbacks: {
            label: (context) => {
              const label = context.dataset.label || ''
              const value = formatValue(context.parsed.y)
              return label ? `${label}: ${value}` : value
            },
          },
        },
      },
      scales: {
        x: xAxisConfig,
        y: {
          ...baseOptions.scales.y,
          grid: {
            ...baseOptions.scales.y.grid,
            display: showGrid,
          },
          title: {
            display: !!yAxisLabel,
            text: yAxisLabel,
            color: getColor(chartColors.text, dark),
          },
          ticks: {
            ...baseOptions.scales.y.ticks,
            callback: (value) => formatValue(value),
          },
        },
      },
      interaction: {
        intersect: false,
        mode: 'index',
      },
      ...customOptions,
    }
  }, [dark, showLegend, showGrid, timeUnit, formatValue, yAxisLabel, xAxisLabel, customOptions])

  return <Line data={data} options={options} />
}

export default LineChart

