import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

import { cn } from '@/lib/utils'

type Position = {
  id: string
  symbol: string
  underlying: string
  logo?: string
  avatarClassName?: string
  lots: number
  expiry: string
  invested: string
  pnl: string
  isPositive: boolean
}

type Props = {
  title: string
  positions: Position[]
  className?: string
}

const TopOptionPositionsCard = ({ title, positions, className }: Props) => {
  return (
    <Card className={className}>
      <CardHeader>
        <span className='text-lg font-semibold'>{title}</span>
      </CardHeader>
      <CardContent className='px-0'>
        <Table>
          <TableHeader>
            <TableRow className='hover:bg-transparent'>
              <TableHead className='pl-4 text-xs tracking-wide uppercase'>Position</TableHead>
              <TableHead className='text-xs tracking-wide uppercase'>Lots</TableHead>
              <TableHead className='text-xs tracking-wide uppercase'>Expiry</TableHead>
              <TableHead className='text-xs tracking-wide uppercase'>Invested</TableHead>
              <TableHead className='pr-4 text-end text-xs tracking-wide uppercase'>P&L</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {positions.map(position => (
              <TableRow key={position.id} className='hover:bg-muted/50 border-none transition-colors'>
                <TableCell className='pl-4 first:pt-4'>
                  <div className='flex items-center gap-2'>
                    <Avatar className='size-10.5 items-center justify-center after:border-0'>
                      {position.logo && (
                        <AvatarImage src={position.logo} alt={position.underlying} className='size-7' />
                      )}
                      <AvatarFallback className={cn('text-xs font-semibold', position.avatarClassName)}>
                        {position.underlying.slice(0, 2)}
                      </AvatarFallback>
                    </Avatar>
                    <div className='flex flex-col gap-0.5'>
                      <span className='text-sm font-medium'>{position.symbol}</span>
                      <span className='text-muted-foreground text-xs'>{position.underlying}</span>
                    </div>
                  </div>
                </TableCell>
                <TableCell className='text-sm tabular-nums'>{position.lots}</TableCell>
                <TableCell className='text-muted-foreground text-xs'>{position.expiry}</TableCell>
                <TableCell className='text-sm tabular-nums'>{position.invested}</TableCell>
                <TableCell className='pr-4 text-end'>
                  <span
                    className={cn(
                      'text-sm font-medium tabular-nums',
                      position.isPositive ? 'text-green-600 dark:text-green-400' : 'text-destructive'
                    )}
                  >
                    {position.isPositive && '+'}
                    {position.pnl}
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}

export default TopOptionPositionsCard
