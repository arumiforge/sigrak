'use client'

// Third-party Imports
import { Treemap } from 'recharts'

// Component Imports
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'

// Util Imports
import { cn } from '@/lib/utils'

const CELL_ALPHA_TOP = 0.85
const CELL_ALPHA_BOTTOM = 0.35

const cellOpacity = (index: number, total: number) =>
  CELL_ALPHA_TOP - (index / Math.max(1, total - 1)) * (CELL_ALPHA_TOP - CELL_ALPHA_BOTTOM)

const formatCompactCurrency = (value: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    notation: 'compact',
    maximumFractionDigits: 1
  }).format(value)

const truncateToWidth = (text: string, maxWidth: number, charWidth: number) => {
  const maxChars = Math.floor(maxWidth / charWidth)

  if (text.length <= maxChars) return text

  return maxChars > 1 ? `${text.slice(0, maxChars - 1)}…` : ''
}

export interface IndustryPipelinePoint {
  key: string
  label: string
  value: number
}

export interface PipelineByIndustryChartProps {
  title?: string
  description?: string
  metric: string
  data: IndustryPipelinePoint[]
  className?: string
}

type CellProps = {
  x?: number
  y?: number
  width?: number
  height?: number
  index?: number

  /** Recharts' node depth: 0 is the tree's ROOT, 1 is a sector. See the guard in `TreemapCell`. */
  depth?: number
  label?: string
  value?: number
  total?: number
}

const TreemapCell = ({
  x = 0,
  y = 0,
  width = 0,
  height = 0,
  index = 0,
  depth = 1,
  label,
  value,
  total = 1
}: CellProps) => {
  /*
   * ! THE ROOT NODE MUST DRAW NOTHING. Recharts renders a Treemap's root through this same `content`
   * ! component, carrying the TOTAL - so without this guard the card paints the total's label over
   * ! the largest cell's own, and a full-size rect behind every cell. The cells are semi-transparent,
   * ! so that rect also changes what each fill composites over. Any custom `content` on a Recharts
   * ! hierarchy chart needs this guard.
   */
  if (depth === 0) return null

  const clipId = `treemap-cell-clip-${index}`
  const fitsLabel = width >= 36 && height >= 24
  const fitsValue = width >= 36 && height >= 40
  const availableWidth = width - 10
  const truncatedLabel = fitsLabel ? truncateToWidth(label ?? '', availableWidth, 7.5) : ''
  const valueText = value === undefined ? '' : formatCompactCurrency(value)
  const truncatedValue = fitsValue ? truncateToWidth(valueText, availableWidth, 6.5) : ''

  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          <rect x={x} y={y} width={width} height={height} rx={4} />
        </clipPath>
      </defs>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={4}
        fill='var(--chart-1)'
        fillOpacity={cellOpacity(index, total)}
        stroke='var(--card)'
        strokeWidth={2}
      />
      <g clipPath={`url(#${clipId})`}>
        {truncatedLabel ? (
          <text x={x + 6} y={y + 18} className='fill-white text-xs font-light tracking-[1px] dark:fill-white'>
            {truncatedLabel}
          </text>
        ) : null}
        {truncatedValue ? (
          <text x={x + 6} y={y + 34} className='fill-white text-xs font-light opacity-70 dark:fill-white'>
            {truncatedValue}
          </text>
        ) : null}
      </g>
    </g>
  )
}

const PipelineByIndustryChart = ({
  title = 'Pipeline by industry',
  description = 'Open pipeline by the account’s sector — area is share',
  metric,
  data,
  className
}: PipelineByIndustryChartProps) => {
  const cells = data.map(row => ({ ...row, total: data.length }))

  return (
    <Card className={cn('gap-4', className)}>
      <CardHeader>
        <CardDescription>{title}</CardDescription>
        <CardTitle className='text-2xl leading-none font-semibold'>{metric}</CardTitle>
        <p className='text-muted-foreground text-xs'>{description}</p>
      </CardHeader>
      <CardContent>
        <ChartContainer
          config={{ value: { label: 'Open pipeline', color: 'var(--chart-1)' } }}
          className='aspect-auto size-full h-64'
        >
          <Treemap
            data={cells}
            dataKey='value'
            nameKey='label'
            isAnimationActive={false}
            content={<TreemapCell />}
            stroke='var(--card)'
          >
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  hideIndicator
                  labelFormatter={(_, payload) => payload?.[0]?.payload?.label ?? ''}
                  formatter={value => formatCompactCurrency(Number(value))}
                />
              }
            />
          </Treemap>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

export default PipelineByIndustryChart
