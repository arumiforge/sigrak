'use client'

import { useState } from 'react'

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'

import { cn } from '@/lib/utils'

const listItems = ['Export', 'Download', 'Refresh']

const computeCostData = [
  { day: 'Feb 01', cost: 52 },
  { day: 'Feb 02', cost: 61 },
  { day: 'Feb 03', cost: 47 },
  { day: 'Feb 04', cost: 73 },
  { day: 'Feb 05', cost: 85 },
  { day: 'Feb 06', cost: 58 },
  { day: 'Feb 07', cost: 39 },
  { day: 'Feb 08', cost: 76 },
  { day: 'Feb 09', cost: 44 },
  { day: 'Feb 10', cost: 67 },
  { day: 'Feb 11', cost: 92 },
  { day: 'Feb 12', cost: 35 },
  { day: 'Feb 13', cost: 53 },
  { day: 'Feb 14', cost: 80 },
  { day: 'Feb 15', cost: 49 },
  { day: 'Feb 16', cost: 74 },
  { day: 'Feb 17', cost: 62 },
  { day: 'Feb 18', cost: 96 },
  { day: 'Feb 19', cost: 41 },
  { day: 'Feb 20', cost: 83 },
  { day: 'Feb 21', cost: 55 },
  { day: 'Feb 22', cost: 37 },
  { day: 'Feb 23', cost: 70 },
  { day: 'Feb 24', cost: 64 },
  { day: 'Feb 25', cost: 57 },
  { day: 'Feb 26', cost: 91 },
  { day: 'Feb 27', cost: 78 },
  { day: 'Feb 28', cost: 46 }
]

const computeCostConfig = {
  cost: {
    label: 'Cost',
    color: 'var(--chart-2)'
  }
} satisfies ChartConfig

const storageCostData = [
  { day: 'Feb 01', cost: 48 },
  { day: 'Feb 02', cost: 63 },
  { day: 'Feb 03', cost: 77 },
  { day: 'Feb 04', cost: 42 },
  { day: 'Feb 05', cost: 88 },
  { day: 'Feb 06', cost: 56 },
  { day: 'Feb 07', cost: 71 },
  { day: 'Feb 08', cost: 38 },
  { day: 'Feb 09', cost: 82 },
  { day: 'Feb 10', cost: 51 },
  { day: 'Feb 11', cost: 94 },
  { day: 'Feb 12', cost: 67 },
  { day: 'Feb 13', cost: 79 },
  { day: 'Feb 14', cost: 44 },
  { day: 'Feb 15', cost: 60 },
  { day: 'Feb 16', cost: 86 },
  { day: 'Feb 17', cost: 53 },
  { day: 'Feb 18', cost: 91 },
  { day: 'Feb 19', cost: 46 },
  { day: 'Feb 20', cost: 75 },
  { day: 'Feb 21', cost: 69 },
  { day: 'Feb 22', cost: 57 },
  { day: 'Feb 23', cost: 83 },
  { day: 'Feb 24', cost: 62 },
  { day: 'Feb 25', cost: 49 },
  { day: 'Feb 26', cost: 97 },
  { day: 'Feb 27', cost: 74 },
  { day: 'Feb 28', cost: 58 }
]

const storageCostConfig = {
  cost: {
    label: 'Cost',
    color: 'var(--chart-3)'
  }
} satisfies ChartConfig

const networkCostData = [
  { day: 'Feb 01', cost: 43 },
  { day: 'Feb 02', cost: 58 },
  { day: 'Feb 03', cost: 36 },
  { day: 'Feb 04', cost: 72 },
  { day: 'Feb 05', cost: 81 },
  { day: 'Feb 06', cost: 49 },
  { day: 'Feb 07', cost: 64 },
  { day: 'Feb 08', cost: 55 },
  { day: 'Feb 09', cost: 87 },
  { day: 'Feb 10', cost: 41 },
  { day: 'Feb 11', cost: 76 },
  { day: 'Feb 12', cost: 62 },
  { day: 'Feb 13', cost: 93 },
  { day: 'Feb 14', cost: 38 },
  { day: 'Feb 15', cost: 67 },
  { day: 'Feb 16', cost: 52 },
  { day: 'Feb 17', cost: 79 },
  { day: 'Feb 18', cost: 44 },
  { day: 'Feb 19', cost: 88 },
  { day: 'Feb 20', cost: 61 },
  { day: 'Feb 21', cost: 47 },
  { day: 'Feb 22', cost: 83 },
  { day: 'Feb 23', cost: 56 },
  { day: 'Feb 24', cost: 70 },
  { day: 'Feb 25', cost: 39 },
  { day: 'Feb 26', cost: 95 },
  { day: 'Feb 27', cost: 68 },
  { day: 'Feb 28', cost: 53 }
]

const networkCostConfig = {
  cost: {
    label: 'Cost',
    color: 'var(--chart-4)'
  }
} satisfies ChartConfig

const chartDataMap = {
  compute: { data: computeCostData, config: computeCostConfig },
  storage: { data: storageCostData, config: storageCostConfig },
  network: { data: networkCostData, config: networkCostConfig }
} as const

type Service = keyof typeof chartDataMap

const InfrastructureCostCard = ({ className }: { className?: string }) => {
  const [selectedService, setSelectedService] = useState<Service>('compute')

  const items = [
    { value: 'compute', label: 'Compute', amount: '$0.9M' },
    { value: 'storage', label: 'Storage', amount: '$0.4M' },
    { value: 'network', label: 'Network', amount: '$0.3M' }
  ]

  const { data: activeData, config: activeConfig } = chartDataMap[selectedService]

  return (
    <Card className={cn('gap-4 text-base', className)}>
      <CardHeader className='flex justify-between'>
        <div className='flex flex-col gap-1'>
          <span className='text-lg font-semibold'>Infrastructure cost by service</span>
          <span className='text-muted-foreground text-sm'>Monthly cloud spending breakdown across service types</span>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant='ghost' size='icon' className='text-muted-foreground size-6 rounded-full'>
              <IconPlaceholder
                lucide='EllipsisVerticalIcon'
                tabler='IconDotsVertical'
                hugeicons='EllipsisVertical'
                phosphor='DotsThreeVerticalIcon'
                remixicon='RiMore2Line'
              />
              <span className='sr-only'>Menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end'>
            <DropdownMenuGroup>
              {listItems.map((item, index) => (
                <DropdownMenuItem key={index}>{item}</DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>
      <CardContent className='flex flex-col gap-6'>
        <fieldset className='space-y-4'>
          <RadioGroup
            className='grid grid-cols-3 gap-2'
            value={selectedService}
            onValueChange={val => setSelectedService(val as Service)}
          >
            {items.map(item => (
              <label
                key={item.value}
                className='border-input has-data-checked:border-primary/80 has-focus-visible:border-ring has-focus-visible:ring-ring/50 relative flex cursor-pointer flex-col gap-3 rounded-md border px-2 py-3 transition-[color,box-shadow] outline-none has-focus-visible:ring-[3px] has-data-disabled:cursor-not-allowed has-data-disabled:opacity-50'
              >
                <RadioGroupItem
                  id={`${item.value}`}
                  value={item.value}
                  className='sr-only absolute inset-0'
                  aria-label={`service-radio-${item.value}`}
                />
                <p className='flex flex-col gap-1 max-sm:items-center'>
                  <span className='text-muted-foreground text-sm'>{item.label}</span>
                  <span className='font-semibold'>{item.amount}</span>
                </p>
              </label>
            ))}
          </RadioGroup>
        </fieldset>

        {/* Active Service Cost Chart */}
        <ChartContainer config={activeConfig} className='max-h-75 min-h-40 w-full'>
          <BarChart accessibilityLayer data={activeData} margin={{ left: -10 }}>
            <CartesianGrid vertical={false} strokeDasharray='4' stroke='var(--border)' />
            <XAxis
              dataKey='day'
              tickLine={false}
              tickMargin={10}
              tick={{ fill: 'var(--muted-foreground)' }}
              minTickGap={20}
              axisLine={false}
            />
            <YAxis
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
              tickFormatter={value => `$${value}K`}
              tickLine={false}
              tickMargin={8}
              tick={{ fill: 'var(--muted-foreground)' }}
              axisLine={false}
            />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  formatter={(value, name, item) => {
                    return (
                      <>
                        <div className='flex w-full items-center gap-2'>
                          <div
                            className='h-2.5 w-2.5 shrink-0 rounded-xs'
                            style={{ backgroundColor: 'var(--color-cost)' }}
                          />
                          <span className='flex-1'>{activeConfig.cost.label}</span>
                          <span className='text-foreground font-mono font-medium tabular-nums'>
                            ${item.payload.cost}K
                          </span>
                        </div>
                      </>
                    )
                  }}
                />
              }
            />
            <Bar dataKey='cost' fill='var(--color-cost)' />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

export default InfrastructureCostCard
