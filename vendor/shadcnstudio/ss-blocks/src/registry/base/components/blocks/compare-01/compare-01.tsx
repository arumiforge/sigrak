import type { ReactNode } from 'react'
import { Fragment } from 'react'

import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'

import { MotionPreset } from '@/components/ui/motion-preset'
import { PrimaryGrowButton } from '@/components/ui/grow-button'

import { cn } from '@/lib/utils'

type RowData = {
  name: string
  isKey?: boolean
  icon?: ReactNode
  isHighlighted?: boolean
  columnData: (string | ReactNode)[]
}[]

const CompareUILib = ({ rowdata }: { rowdata: RowData }) => {
  return (
    <div className='px-4 py-8 sm:px-6 sm:py-16 lg:px-8 lg:py-24'>
      <div className='bg-muted mx-auto max-w-7xl space-y-16 rounded-xl px-8 py-16'>
        <div className='flex flex-col items-center gap-4'>
          <MotionPreset fade slide={{ direction: 'up', offset: 50 }} blur delay={0.7} transition={{ duration: 0.5 }}>
            <Badge variant='outline' className='h-auto px-2 py-0.5 text-sm font-normal'>
              Comparison
            </Badge>
          </MotionPreset>
          <MotionPreset fade slide={{ direction: 'up', offset: 50 }} blur delay={0.5} transition={{ duration: 0.5 }}>
            <h1 className='text-center text-3xl font-semibold text-balance sm:text-4xl'>Why we stand out</h1>
          </MotionPreset>

          <MotionPreset fade slide={{ direction: 'up', offset: 50 }} blur delay={0.3} transition={{ duration: 0.5 }}>
            <p className='text-muted-foreground mx-auto max-w-2xl text-center text-xl'>
              See what sets Grow apart - powerful tools, real-time insights, and seamless integrations smarter marketing
              decisions.
            </p>
          </MotionPreset>
          <MotionPreset fade slide={{ direction: 'up', offset: 50 }} blur delay={0.1} transition={{ duration: 0.5 }}>
            <PrimaryGrowButton render={<a href='#' />}>Start your free trial</PrimaryGrowButton>
          </MotionPreset>
        </div>
        <MotionPreset fade blur delay={1.3} transition={{ duration: 0.5 }}>
          <Card className='w-full overflow-x-auto rounded-xl border py-6 shadow-none ring-0'>
            <CardContent className='px-6'>
              <div className='grid min-w-250 grid-cols-4 overflow-y-auto rounded-xl border'>
                {/* Header Row */}
                {rowdata.map((row, colIndex) => (
                  <div
                    key={`header-${row.name}-${colIndex}`}
                    className={cn(
                      'flex items-center border-b px-6 pt-4',

                      {
                        'bg-primary/5 mt-4 h-17.5 rounded-t-md border-x border-t pt-0': row.isHighlighted,
                        'border-r': colIndex === 0,
                        'h-21.5': !row.isHighlighted,
                        'justify-center': colIndex !== 0
                      }
                    )}
                  >
                    {row.isKey ? (
                      <h3 className='text-xl font-semibold'>{row.name}</h3>
                    ) : (
                      <div className='flex items-center justify-center gap-2.5'>
                        {row.icon && <div>{row.icon}</div>}
                        <h3 className='text-xl font-semibold'>{row.name}</h3>
                      </div>
                    )}
                  </div>
                ))}

                {/* Data Rows */}
                {rowdata[0].columnData.map((_, rowIndex) => (
                  <Fragment key={`cell-${rowdata[0].columnData[rowIndex]}-${rowIndex}`}>
                    {rowdata.map((col, colIndex) => (
                      <div
                        key={`cell-${col.name}-${rowIndex}-${colIndex}`}
                        className={cn('flex h-15 items-center px-6', {
                          'bg-primary/5 text-card-foreground! border-x': col.isHighlighted,
                          'border-r text-base font-medium': colIndex === 0,
                          'text-muted-foreground justify-center text-sm': colIndex > 0 && colIndex < rowdata.length,
                          'border-b': col.isHighlighted || rowIndex !== col.columnData.length - 1,
                          'h-19 border-b-0 pb-4': !col.isHighlighted && rowIndex === col.columnData.length - 1,
                          'rounded-b-md pb-0!': col.isHighlighted && rowIndex === col.columnData.length - 1
                        })}
                      >
                        <div className={cn(colIndex === 0 ? '' : 'text-center')}>
                          {col.isKey ? (
                            <>
                              <span className='me-px'>{rowIndex + 1}.</span> {col.columnData[rowIndex]}
                            </>
                          ) : (
                            col.columnData[rowIndex]
                          )}
                        </div>
                      </div>
                    ))}
                  </Fragment>
                ))}
              </div>
            </CardContent>
          </Card>
        </MotionPreset>
      </div>
    </div>
  )
}

export default CompareUILib
