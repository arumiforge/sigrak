import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

import { cn } from '@/lib/utils'

type OiPosition = {
  id: string
  underlying: string
  symbol: string
  changePercent: number
}

type Props = {
  title: string
  positions: OiPosition[]
  className?: string
}

const OiRankingCard = ({ title, positions, className }: Props) => {
  const maxChangeMagnitude = Math.max(...positions.map(position => Math.abs(position.changePercent)), 1)

  return (
    <Card className={className}>
      <CardHeader>
        <span className='text-lg font-semibold'>{title}</span>
      </CardHeader>
      <CardContent className='px-0'>
        <Table>
          <TableHeader>
            <TableRow className='hover:bg-transparent'>
              <TableHead className='pl-4'>Instrument</TableHead>
              <TableHead>Contract</TableHead>
              <TableHead className='pr-4'>OI Change</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {positions.map(position => {
              const isPositive = position.changePercent >= 0
              const barWidth = (Math.abs(position.changePercent) / maxChangeMagnitude) * 100

              return (
                <TableRow key={position.id} className='border-none hover:bg-transparent'>
                  <TableCell className='pl-4 text-sm font-medium first:pt-4'>{position.underlying}</TableCell>
                  <TableCell className='text-muted-foreground text-xs'>{position.symbol}</TableCell>
                  <TableCell className='pr-4'>
                    <div className='flex items-center gap-2'>
                      <span
                        className={cn(
                          'text-sm font-medium tabular-nums',
                          isPositive ? 'text-green-600 dark:text-green-400' : 'text-destructive'
                        )}
                      >
                        {isPositive && '+'}
                        {position.changePercent.toFixed(2)}%
                      </span>
                      <Progress
                        value={barWidth}
                        className={cn(
                          'w-16 flex-1 *:data-[slot=progress-track]:h-1.5',
                          isPositive
                            ? '**:data-[slot=progress-indicator]:bg-green-600 dark:**:data-[slot=progress-indicator]:bg-green-400'
                            : '**:data-[slot=progress-indicator]:bg-destructive'
                        )}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}

export default OiRankingCard
