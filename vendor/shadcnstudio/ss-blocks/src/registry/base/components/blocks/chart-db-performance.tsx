'use client'

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ButtonGroup } from '@/components/ui/button-group'
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Separator } from '@/components/ui/separator'

const queryData = [
  { day: 'Feb 01', fast: 4200, slow: 180 },
  { day: 'Feb 02', fast: 5800, slow: 240 },
  { day: 'Feb 03', fast: 3100, slow: 520 },
  { day: 'Feb 04', fast: 4900, slow: 310 },
  { day: 'Feb 05', fast: 6700, slow: 90 },
  { day: 'Feb 06', fast: 7200, slow: 130 },
  { day: 'Feb 07', fast: 6900, slow: 870 },
  { day: 'Feb 08', fast: 5400, slow: 1100 },
  { day: 'Feb 09', fast: 4800, slow: 760 },
  { day: 'Feb 10', fast: 5600, slow: 430 },
  { day: 'Feb 11', fast: 6100, slow: 280 },
  { day: 'Feb 12', fast: 7400, slow: 190 },
  { day: 'Feb 13', fast: 6800, slow: 340 },
  { day: 'Feb 14', fast: 8100, slow: 60 },
  { day: 'Feb 15', fast: 5200, slow: 410 },
  { day: 'Feb 16', fast: 6300, slow: 680 },
  { day: 'Feb 17', fast: 5900, slow: 1240 },
  { day: 'Feb 18', fast: 7100, slow: 530 },
  { day: 'Feb 19', fast: 6600, slow: 370 },
  { day: 'Feb 20', fast: 4700, slow: 920 },
  { day: 'Feb 21', fast: 7800, slow: 290 },
  { day: 'Feb 22', fast: 8300, slow: 110 },
  { day: 'Feb 23', fast: 7500, slow: 640 },
  { day: 'Feb 24', fast: 6900, slow: 480 },
  { day: 'Feb 25', fast: 7200, slow: 310 },
  { day: 'Feb 26', fast: 6400, slow: 750 },
  { day: 'Feb 27', fast: 5800, slow: 890 },
  { day: 'Feb 28', fast: 6100, slow: 1030 }
]

const queryConfig = {
  fast: {
    label: 'Fast Queries',
    color: 'var(--chart-2)'
  },
  slow: {
    label: 'Slow Queries',
    color: 'var(--chart-1)'
  }
} satisfies ChartConfig

const DatabaseQueryCard = ({ className }: { className?: string }) => {
  return (
    <Card className={className}>
      <CardHeader className='flex gap-4 max-sm:flex-col sm:items-center sm:justify-between'>
        <div>
          <CardTitle className='text-lg'>prod-db-primary</CardTitle>
          <p className='mt-1 text-sm'>
            <span className='text-muted-foreground'>Instance ID: </span>
            <span>db_mX4kR9p</span>
          </p>
        </div>

        <div className='flex items-center gap-4'>
          <div className='flex flex-col gap-1 text-sm'>
            <span className='text-muted-foreground line-clamp-1'>Avg Query Time</span>
            <span className='font-medium'>42 ms</span>
          </div>
          <Separator orientation='vertical' className='h-10!' />
          <div className='flex flex-col gap-1 text-sm'>
            <span className='text-muted-foreground line-clamp-1'>Slow Queries</span>
            <span className='font-medium'>1,243</span>
          </div>
          <Separator orientation='vertical' className='h-10!' />
          <div className='flex flex-col gap-1 text-sm'>
            <span className='text-muted-foreground line-clamp-1'>Uptime</span>
            <span className='font-medium'>99.97%</span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Separator />
      </CardContent>
      <CardContent>
        <Collapsible defaultOpen={true}>
          <Card className='rounded-none py-0 shadow-none ring-0'>
            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-3'>
                <Badge className='h-auto border-emerald-600 bg-emerald-600/10 text-emerald-600 dark:border-emerald-400 dark:bg-emerald-400/10 dark:text-emerald-400'>
                  Healthy
                </Badge>
                <Separator orientation='vertical' className='h-7!' />
                <span className='text-muted-foreground text-sm'>PostgreSQL 16.2 - last analyzed Feb 28, 2026</span>
              </div>
              <CardAction className='max-sm:hidden'>
                <CollapsibleTrigger
                  render={<div className='flex cursor-pointer items-center gap-1.5 text-sm' />}
                  nativeButton={false}
                >
                  <IconPlaceholder
                    lucide='ChevronUpIcon'
                    tabler='IconChevronUp'
                    hugeicons='ArrowUp01Icon'
                    phosphor='CaretUpIcon'
                    remixicon='RiArrowUpSLine'
                    className='size-4.5 transition-transform duration-300 in-data-closed:rotate-180 in-data-open:rotate-0'
                  />
                  <span className='in-data-open:hidden'>Show details</span>
                  <span className='in-data-closed:hidden'>Hide details</span>
                </CollapsibleTrigger>
              </CardAction>
            </div>
            <CollapsibleContent className='flex h-(--collapsible-panel-height) overflow-hidden transition-all duration-300 data-ending-style:h-0 data-starting-style:h-0 max-sm:hidden'>
              <div className='w-full'>
                <Card className='bg-muted border shadow-none ring-0'>
                  <CardHeader className='flex items-center justify-between gap-4'>
                    <CardTitle className='font-medium'>Query distribution</CardTitle>
                    <ButtonGroup>
                      <Button variant='ghost' size='icon'>
                        <IconPlaceholder
                          lucide='ChevronLeftIcon'
                          tabler='IconChevronLeft'
                          hugeicons='ArrowLeft01Icon'
                          phosphor='CaretLeftIcon'
                          remixicon='RiArrowLeftSLine'
                        />
                        <span className='sr-only'>Previous</span>
                      </Button>
                      <span className='inline-flex items-center p-1 text-sm font-medium'>Feb 1 - 28, 2026</span>
                      <Button variant='ghost' size='icon'>
                        <IconPlaceholder
                          lucide='ChevronRightIcon'
                          tabler='IconChevronRight'
                          hugeicons='ArrowRight01Icon'
                          phosphor='CaretRightIcon'
                          remixicon='RiArrowRightSLine'
                        />
                        <span className='sr-only'>Next</span>
                      </Button>
                    </ButtonGroup>
                  </CardHeader>
                  <CardContent>
                    <ChartContainer config={queryConfig} className='max-h-75 min-h-40 w-full'>
                      <BarChart accessibilityLayer data={queryData} margin={{ left: -15 }}>
                        <CartesianGrid vertical={false} strokeDasharray='4' stroke='var(--border)' />
                        <XAxis
                          dataKey='day'
                          tickLine={false}
                          tickMargin={10}
                          minTickGap={20}
                          axisLine={false}
                          tick={{ fill: 'var(--muted-foreground)' }}
                        />
                        <YAxis
                          domain={[0, 10000]}
                          ticks={[0, 2500, 5000, 7500, 10000]}
                          tickFormatter={value => `${value / 1000}k`}
                          tickLine={false}
                          tickMargin={8}
                          axisLine={false}
                          tick={{ fill: 'var(--muted-foreground)' }}
                        />
                        <ChartTooltip cursor={false} content={<ChartTooltipContent className='min-w-40' />} />
                        <Bar dataKey='fast' stackId='a' fill='var(--color-fast)' />
                        <Bar dataKey='slow' stackId='a' fill='var(--color-slow)' />
                      </BarChart>
                    </ChartContainer>
                  </CardContent>
                </Card>
              </div>
            </CollapsibleContent>
            <Card className='bg-muted border shadow-none ring-0 sm:hidden'>
              <CardHeader className='flex items-center justify-between gap-4'>
                <CardTitle className='font-medium'>Query distribution</CardTitle>
                <ButtonGroup className='divide-primary-foreground/30 divide-x'>
                  <Button variant='ghost' size='icon' className='border-primary/50 border'>
                    <IconPlaceholder
                      lucide='ChevronLeftIcon'
                      tabler='IconChevronLeft'
                      hugeicons='ArrowLeft01Icon'
                      phosphor='CaretLeftIcon'
                      remixicon='RiArrowLeftSLine'
                    />
                    <span className='sr-only'>Previous</span>
                  </Button>
                  <Button variant='ghost' size='icon' className='border-primary/50 border'>
                    <IconPlaceholder
                      lucide='ChevronRightIcon'
                      tabler='IconChevronRight'
                      hugeicons='ArrowRight01Icon'
                      phosphor='CaretRightIcon'
                      remixicon='RiArrowRightSLine'
                    />
                    <span className='sr-only'>Next</span>
                  </Button>
                </ButtonGroup>
              </CardHeader>
              <CardContent>
                <ChartContainer config={queryConfig} className='max-h-75 min-h-60 w-full'>
                  <BarChart accessibilityLayer data={queryData} margin={{ left: -22 }}>
                    <CartesianGrid vertical={false} strokeDasharray='4' stroke='var(--border)' />
                    <XAxis
                      dataKey='day'
                      tickLine={false}
                      tickMargin={10}
                      minTickGap={20}
                      axisLine={false}
                      tick={{ fill: 'var(--muted-foreground)' }}
                    />
                    <YAxis
                      domain={[0, 10000]}
                      ticks={[0, 2500, 5000, 7500, 10000]}
                      tickFormatter={value => `${value / 1000}k`}
                      tickLine={false}
                      tickMargin={8}
                      axisLine={false}
                      tick={{ fill: 'var(--muted-foreground)' }}
                    />
                    <ChartTooltip cursor={false} content={<ChartTooltipContent className='min-w-40' />} />
                    <Bar dataKey='fast' stackId='a' fill='var(--color-fast)' />
                    <Bar dataKey='slow' stackId='a' fill='var(--color-slow)' />
                  </BarChart>
                </ChartContainer>
              </CardContent>
            </Card>
          </Card>
        </Collapsible>
      </CardContent>
    </Card>
  )
}

export default DatabaseQueryCard
