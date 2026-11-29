'use client'

// React Imports
import type { ReactNode } from 'react'

// Third-party Imports
import { Area, AreaChart, YAxis } from 'recharts'

// Component Imports
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { ChartContainer } from '@/components/ui/chart'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'

type StatisticsInventoryOverviewProps = {
  totalSkus: {
    value: number
    warehouseCount: number
    addedInPeriod: number
  }

  inventoryValue: {
    value: string
    changePercent: number
    trend: 'up' | 'down'
    sparkline: number[]
  }

  lowStock: {
    count: number
    urgentCount: number
    utilizationPercent: number
  }

  outOfStock: {
    count: number
    revenueAtRisk: string
  }

  icons: {
    totalSkus: ReactNode
    inventoryValue: ReactNode
    lowStock: ReactNode
    outOfStock: ReactNode
    trend: ReactNode
  }
}

type KpiShellProps = {
  icon: ReactNode
  label: string
  value: ReactNode
  children: ReactNode
}

const sparklineConfig = {
  value: {
    label: 'Inventory value',
    color: 'var(--chart-1)'
  }
}

const KpiShell = ({ icon, label, value, children }: KpiShellProps) => (
  <Card className='justify-between gap-4!'>
    <CardContent className='flex flex-row items-center gap-4'>
      <span className='bg-muted text-foreground grid size-12 shrink-0 place-items-center rounded-full [&>svg]:size-5'>
        {icon}
      </span>

      <div className='min-w-0 flex-1'>
        <p className='text-muted-foreground text-sm font-medium'>{label}</p>

        <div className='mt-0.5 flex items-center gap-2'>{value}</div>
      </div>
    </CardContent>

    <CardContent className='gap-0'>{children}</CardContent>
  </Card>
)

const StatisticsInventoryOverview = ({
  totalSkus,
  inventoryValue,
  lowStock,
  outOfStock,
  icons
}: StatisticsInventoryOverviewProps) => {
  const sparklineData = inventoryValue.sparkline.map((value, index) => ({
    index,
    value
  }))

  return (
    <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4'>
      {/* Total SKUs */}
      <KpiShell
        icon={icons.totalSkus}
        label='Total SKUs'
        value={<span className='text-2xl font-semibold tabular-nums'>{totalSkus.value.toLocaleString()}</span>}
      >
        <Separator className='mb-4' />

        <p className='text-muted-foreground text-xs'>
          +{totalSkus.addedInPeriod} added · {totalSkus.warehouseCount} warehouses
        </p>
      </KpiShell>

      {/* Inventory Value */}
      <KpiShell
        icon={icons.inventoryValue}
        label='Inventory Value'
        value={
          <>
            <span className='text-2xl font-semibold tabular-nums'>{inventoryValue.value}</span>

            <Badge variant={inventoryValue.trend === 'up' ? 'default' : 'destructive'}>
              {icons.trend}
              {inventoryValue.changePercent > 0 ? '+' : ''}
              {inventoryValue.changePercent}%
            </Badge>
          </>
        }
      >
        <div className='flex items-center'>
          <span className='text-muted-foreground shrink-0 text-xs'>vs previous 30 days</span>

          <ChartContainer config={sparklineConfig} className='h-9 min-w-0 flex-1'>
            <AreaChart
              data={sparklineData}
              margin={{
                top: 2,
                left: 0,
                right: 0,
                bottom: 0
              }}
            >
              <YAxis hide domain={['dataMin', 'dataMax']} />

              <Area
                dataKey='value'
                type='monotone'
                fill='var(--color-value)'
                fillOpacity={0.2}
                stroke='var(--color-value)'
                strokeWidth={2}
              />
            </AreaChart>
          </ChartContainer>
        </div>
      </KpiShell>

      {/* Low Stock */}
      <KpiShell
        icon={icons.lowStock}
        label='Low Stock'
        value={<span className='text-warning text-2xl font-semibold tabular-nums'>{lowStock.count}</span>}
      >
        <p className='text-muted-foreground text-xs'>{lowStock.urgentCount} urgent at risk</p>

        <Progress value={lowStock.utilizationPercent} className='mt-3' />
      </KpiShell>

      {/* Out of Stock */}
      <KpiShell
        icon={icons.outOfStock}
        label='Out of Stock'
        value={<span className='text-destructive text-2xl font-semibold tabular-nums'>{outOfStock.count}</span>}
      >
        <div className='flex items-center justify-between gap-2 text-xs'>
          <span className='text-muted-foreground'>Est. revenue at risk</span>

          <span className='text-destructive font-semibold tabular-nums'>{outOfStock.revenueAtRisk}</span>
        </div>
      </KpiShell>
    </div>
  )
}

export default StatisticsInventoryOverview
