'use client'

import { Cell, Label, Pie, PieChart } from 'recharts'

import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'

// --- Single source of truth ---
const SEGMENTS = [
  { name: 'On Track', tasks: 84 },
  { name: 'At Risk', tasks: 31 },
  { name: 'Delayed', tasks: 15 }
]

const CHART_COLORS = ['var(--chart-5)', 'var(--chart-3)', 'var(--chart-1)']

const chartConfig = {
  tasks: { label: 'Tasks' }
} satisfies ChartConfig

// --- Component ---
const ProjectHealthOverview = ({ className }: { className?: string }) => {
  const totalTasks = SEGMENTS.reduce((s, d) => s + d.tasks, 0)

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className='text-xl font-semibold'>Project Health Overview</CardTitle>
        <CardDescription className='text-base'>Real-time status across all active sprints</CardDescription>
      </CardHeader>

      <CardContent>
        <div className='flex flex-col gap-6'>
          {/* Left: enhanced donut chart */}
          <div className='mx-auto shrink-0'>
            <ChartContainer config={chartConfig} className='h-40 w-40'>
              <PieChart margin={{ top: 0, bottom: 0, left: 0, right: 0 }}>
                <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
                <Pie
                  data={SEGMENTS}
                  dataKey='tasks'
                  nameKey='name'
                  innerRadius={56}
                  outerRadius={70}
                  paddingAngle={3}
                  strokeWidth={0}
                >
                  {SEGMENTS.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                  <Label
                    content={({ viewBox }) => {
                      if (viewBox && 'cx' in viewBox && 'cy' in viewBox) {
                        return (
                          <text x={viewBox.cx} y={viewBox.cy} textAnchor='middle' dominantBaseline='auto'>
                            <tspan x={viewBox.cx} y={viewBox.cy} className='fill-foreground text-2xl font-semibold'>
                              {totalTasks}
                            </tspan>
                            <tspan x={viewBox.cx} y={(viewBox.cy || 0) + 20} className='fill-muted-foreground text-sm'>
                              Active Tasks
                            </tspan>
                          </text>
                        )
                      }
                    }}
                  />
                </Pie>
              </PieChart>
            </ChartContainer>
          </div>

          {/* Right: enhanced legend with cards */}
          <div className='grid gap-3 sm:grid-cols-1 lg:basis-1/3'>
            {SEGMENTS.map((item, i) => {
              const share = ((item.tasks / totalTasks) * 100).toFixed(1)

              return (
                <Card
                  key={i}
                  className='w-full py-3 text-base shadow-none transition-all duration-300 ease-out hover:shadow-md'
                >
                  <CardContent className='flex items-center justify-between gap-6 px-4'>
                    <div className='flex items-center gap-2.5'>
                      <div
                        className='size-2.5 rounded-full'
                        style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }}
                      />
                      <span className='font-semibold'>{item.name}</span>
                    </div>

                    <div className='flex items-center gap-2'>
                      <span className='font-semibold tabular-nums'>{item.tasks}</span>
                      <Badge
                        variant='secondary'
                        className='text-muted-foreground h-6 rounded-md px-3 py-1 font-semibold tabular-nums'
                      >
                        {share}%
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default ProjectHealthOverview
