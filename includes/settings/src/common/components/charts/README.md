# Chart Components

A collection of reusable chart components built on Chart.js and react-chartjs-2 for the DE/WPE Settings Framework.

## Installation

The chart components require Chart.js and related dependencies. These are included in the settings framework package.json:

```bash
npm install chart.js react-chartjs-2 chartjs-adapter-date-fns date-fns
```

## Components

### BarChart

Vertical or horizontal bar charts with optional stacking.

```jsx
import { BarChart } from '@/common/components/charts'

<BarChart
  labels={['Jan', 'Feb', 'Mar', 'Apr']}
  datasets={[
    { label: 'Downloads', data: [120, 190, 300, 250] },
    { label: 'Sales', data: [50, 80, 120, 100] },
  ]}
  horizontal={false}
  stacked={false}
  showLegend={true}
/>
```

**Props:**
- `labels` - Array of labels for each bar
- `datasets` - Array of `{ label, data, color? }` objects
- `horizontal` - Render as horizontal bars (default: false)
- `stacked` - Stack multiple datasets (default: false)
- `showLegend` - Show chart legend (default: false)
- `showGrid` - Show grid lines (default: true)
- `formatValue` - Custom value formatter function
- `yAxisLabel` / `xAxisLabel` - Axis labels
- `options` - Additional Chart.js options

### LineChart

Line charts with optional area fill and time-based x-axis.

```jsx
import { LineChart } from '@/common/components/charts'

<LineChart
  labels={['Mon', 'Tue', 'Wed', 'Thu', 'Fri']}
  datasets={[
    { label: 'Views', data: [100, 150, 200, 180, 220], fill: true },
  ]}
  smooth={true}
  showPoints={true}
/>
```

**Props:**
- `labels` - Array of labels for x-axis
- `datasets` - Array of `{ label, data, color?, fill? }` objects
- `fill` - Fill area under line (default: false)
- `smooth` - Use smooth curves (default: true)
- `showPoints` - Show data points (default: true)
- `timeUnit` - Time unit for x-axis ('day', 'week', 'month', 'year')
- `showLegend` / `showGrid` / `formatValue` / axis labels / `options`

### DoughnutChart

Doughnut or pie charts with legend and center text.

```jsx
import { DoughnutChart } from '@/common/components/charts'

<DoughnutChart
  labels={['PDF', 'ZIP', 'Image', 'Other']}
  data={[45, 25, 20, 10]}
  showLegend={true}
  legendPosition="right"
  centerText={{ title: 'Total', value: '100' }}
/>
```

**Props:**
- `labels` - Array of segment labels
- `data` - Array of values
- `colors` - Custom color array (optional)
- `pie` - Render as pie chart (default: false)
- `cutout` - Doughnut hole size 0-100 (default: 70)
- `showLegend` - Show legend (default: true)
- `legendPosition` - 'top', 'bottom', 'left', 'right'
- `showPercentage` - Show percentage in tooltip (default: true)
- `centerText` - `{ title, value }` for center text

### StatCard

Display KPIs with optional trend indicators.

```jsx
import { StatCard, StatCardGrid } from '@/common/components/charts'

<StatCardGrid columns={4}>
  <StatCard
    title="Total Downloads"
    value="12,345"
    icon={<DownloadIcon />}
    iconColor="bg-indigo-500"
    trend={12.5}
    trendLabel="vs last month"
  />
  <StatCard
    title="Unique Products"
    value="89"
    icon={<PackageIcon />}
    iconColor="bg-green-500"
  />
</StatCardGrid>
```

**StatCard Props:**
- `title` - Card title
- `value` - Main value to display
- `icon` - Optional icon component
- `iconColor` - Icon background color class
- `trend` - Trend percentage (positive/negative)
- `trendLabel` - Label for trend (default: 'vs last period')
- `trendInverted` - Negative trend is good (default: false)
- `description` - Additional description
- `loading` - Show loading skeleton

**StatCardGrid Props:**
- `columns` - Grid columns: 2, 3, or 4 (default: 4)

### ChartContainer

Wrapper component providing consistent styling, loading states, and empty states.

```jsx
import { ChartContainer, ChartToolbar, ChartToolbarButton } from '@/common/components/charts'

<ChartContainer
  title="Downloads Over Time"
  description="Daily download counts"
  height={300}
  loading={false}
  empty={data.length === 0}
  emptyMessage="No downloads recorded yet"
  toolbar={
    <ChartToolbar>
      <ChartToolbarButton icon={<RefreshIcon />} label="Refresh" onClick={refresh} />
    </ChartToolbar>
  }
>
  <LineChart {...props} />
</ChartContainer>
```

**Props:**
- `title` / `description` - Header content
- `height` - Chart area height in pixels (default: 300)
- `loading` - Show loading skeleton
- `empty` - Show empty state
- `emptyMessage` - Message for empty state
- `emptyIcon` - Icon for empty state
- `toolbar` - Toolbar component slot

### DateRangePicker

Date range selection with presets and custom dates.

```jsx
import { DateRangePicker, SimpleDateRangePicker } from '@/common/components/charts'

// Full picker with presets and custom inputs
<DateRangePicker
  value={dateRange}
  onChange={setDateRange}
  showCustom={true}
/>

// Simple dropdown version
<SimpleDateRangePicker
  value={dateRange}
  onChange={setDateRange}
/>
```

**DateRangePicker Props:**
- `value` - Current range: `{ start: Date, end: Date }`
- `onChange` - Callback when range changes
- `presets` - Custom presets array (optional)
- `showCustom` - Show custom date inputs (default: true)

## Utilities

### Color Utilities

```jsx
import {
  chartColors,
  getColor,
  getPaletteColor,
  getPaletteColors,
  isDarkMode,
} from '@/common/components/charts'

// Get a color for current theme
const primary = getColor(chartColors.primary, isDarkMode())

// Get multiple palette colors
const colors = getPaletteColors(5, isDarkMode())
```

### Formatters

```jsx
import { formatNumber, formatCurrency, formatPercent } from '@/common/components/charts'

formatNumber(12345)           // "12,345"
formatCurrency(99.99)         // "$99.99"
formatPercent(75)             // "75.0%"
```

## Dark Mode Support

All chart components automatically detect dark mode via the `dark` class on `<html>`. Colors, grids, and tooltips adjust accordingly.

## Examples

### Stats Dashboard

```jsx
import {
  StatCardGrid,
  StatCard,
  ChartContainer,
  BarChart,
  LineChart,
  DoughnutChart,
  DateRangePicker,
} from '@/common/components/charts'

function StatsDashboard() {
  const [dateRange, setDateRange] = useState({
    start: subDays(new Date(), 30),
    end: new Date(),
  })

  return (
    <div className="space-y-6">
      <DateRangePicker value={dateRange} onChange={setDateRange} />
      
      <StatCardGrid>
        <StatCard title="Downloads" value="1,234" trend={5.2} />
        <StatCard title="Products" value="56" />
        <StatCard title="Users" value="789" trend={-2.1} />
        <StatCard title="Today" value="42" />
      </StatCardGrid>

      <div className="grid grid-cols-2 gap-6">
        <ChartContainer title="Downloads Over Time" height={300}>
          <LineChart labels={labels} datasets={lineData} fill />
        </ChartContainer>
        
        <ChartContainer title="Top Products" height={300}>
          <BarChart labels={products} datasets={barData} horizontal />
        </ChartContainer>
      </div>
    </div>
  )
}
```

