/**
 * Bar Chart Component
 * 
 * A flexible bar chart component using Chart.js.
 * Supports horizontal/vertical orientation, stacking, and multiple datasets.
 */
import React, { useMemo, useState, useEffect } from 'react'
import { Bar } from 'react-chartjs-2'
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
 * BarChart Component
 * 
 * @param {Object} props
 * @param {Array} props.labels - Labels for each bar (x-axis for vertical, y-axis for horizontal)
 * @param {Array} props.datasets - Array of dataset objects: { label, data, color? }
 * @param {boolean} props.horizontal - Whether to render horizontal bars
 * @param {boolean} props.stacked - Whether to stack multiple datasets
 * @param {boolean} props.showLegend - Whether to show the legend
 * @param {boolean} props.showGrid - Whether to show grid lines
 * @param {Function} props.formatValue - Custom value formatter for tooltips
 * @param {string} props.yAxisLabel - Label for y-axis
 * @param {string} props.xAxisLabel - Label for x-axis
 * @param {Object} props.options - Additional Chart.js options to merge
 */
export function BarChart({
  labels = [],
  datasets = [],
  horizontal = false,
  stacked = false,
  showLegend = false,
  showGrid = true,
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
    // If datasets prop is provided, use it
    if (datasets && datasets.length > 0) {
      return {
        labels,
        datasets: datasets.map((ds, index) => {
          // Use provided color or get from palette
          const baseColor = ds.color || ds.backgroundColor || getChartColor(index, dark)
          
          return {
            label: ds.label || `Dataset ${index + 1}`,
            data: ds.data,
            // Use solid colors in dark mode (opacity 1.0) for better visibility, semi-transparent in light mode
            backgroundColor: ds.backgroundColor || (dark ? baseColor : withAlpha(baseColor, 0.8)),
            borderColor: ds.borderColor || baseColor,
            borderWidth: ds.borderWidth ?? (dark ? 0 : 1), // No border in dark mode for cleaner look
            borderRadius: ds.borderRadius ?? 4,
            barThickness: ds.barThickness,
            maxBarThickness: ds.maxBarThickness || 50,
          }
        }),
      }
    }
    
    // Fallback: return empty structure
    return {
      labels: labels || [],
      datasets: [],
    }
  }, [labels, datasets, dark])

  const options = useMemo(() => {
    const baseOptions = getDefaultOptions(dark)
    
    return {
      ...baseOptions,
      indexAxis: horizontal ? 'y' : 'x',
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
              const value = formatValue(context.parsed[horizontal ? 'x' : 'y'])
              return label ? `${label}: ${value}` : value
            },
          },
        },
      },
      scales: {
        x: {
          ...baseOptions.scales.x,
          stacked,
          grid: {
            ...baseOptions.scales.x.grid,
            display: showGrid && !horizontal,
          },
          title: {
            display: !!xAxisLabel,
            text: xAxisLabel,
            color: getColor(chartColors.text, dark),
          },
        },
        y: {
          ...baseOptions.scales.y,
          stacked,
          grid: {
            ...baseOptions.scales.y.grid,
            display: showGrid && horizontal,
          },
          title: {
            display: !!yAxisLabel,
            text: yAxisLabel,
            color: getColor(chartColors.text, dark),
          },
          ticks: {
            ...baseOptions.scales.y.ticks,
            callback: horizontal ? undefined : (value) => formatValue(value),
          },
        },
      },
      ...customOptions,
    }
  }, [dark, horizontal, stacked, showLegend, showGrid, formatValue, yAxisLabel, xAxisLabel, customOptions])

  return <Bar data={data} options={options} />
}

export default BarChart

