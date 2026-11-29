'use client'

import { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Card, CardContent, CardTitle } from '@/components/ui/card'
import { BarList } from '@/components/ui/bar-list'
import { NumberTicker } from '@/components/ui/number-ticker'

export type OSData = {
  name: string
  value: number
}

export const osData: OSData[] = [
  { name: 'Windows', value: 3810 },
  { name: 'macOS', value: 2930 },
  { name: 'Android', value: 2040 },
  { name: 'iOS', value: 1080 },
  { name: 'Linux', value: 492 }
]

const valueFormatter = (number: number) => Intl.NumberFormat('en-US').format(number).toString()

const initialSum = osData.reduce((sum, dataPoint) => sum + (dataPoint.value ?? 0), 0)

const OSUsersCard = ({ className }: { className?: string }) => {
  const [values, setValues] = useState({ start: initialSum, end: initialSum })
  const [selectedItem, setSelectedItem] = useState<string | undefined>(undefined)

  const handleBarClick = (item: OSData) => {
    setSelectedItem(item.name)
    setValues({ start: initialSum, end: item.value })
  }

  const clearSelectedItem = () => {
    setSelectedItem(undefined)
    setValues(prev => ({ start: prev.end, end: initialSum }))
  }

  return (
    <Card className={className}>
      <CardContent className='flex flex-1 flex-col gap-6'>
        <div className='rounded-lg border border-dashed p-6'>
          <span className='text-muted-foreground text-sm'>Users</span>
          <p className='text-foreground text-3xl font-semibold'>
            <NumberTicker startValue={values.start} value={values.end} />
          </p>
        </div>
      </CardContent>
      <CardContent className='flex flex-wrap items-start justify-between gap-2'>
        <CardTitle className='font-semibold'>Operating Systems</CardTitle>
        {selectedItem && (
          <button
            type='button'
            onClick={clearSelectedItem}
            className='text-foreground bg-muted hover:bg-accent ring-border inline-flex items-center gap-x-1.5 rounded-md px-2 py-1.5 text-xs ring-1 transition-colors ring-inset'
            aria-label='Remove filter'
          >
            OS
            <span className='font-semibold'>{selectedItem}</span>
            <IconPlaceholder
              lucide='XIcon'
              tabler='IconX'
              hugeicons='Cancel01Icon'
              phosphor='XIcon'
              remixicon='RiCloseLine'
              className='text-muted-foreground -mr-px size-4 shrink-0'
              aria-hidden={true}
            />
          </button>
        )}
      </CardContent>
      <CardContent>
        <BarList
          data={osData.filter(item => !selectedItem || item.name === selectedItem)}
          valueFormatter={valueFormatter}
          onValueChange={item => handleBarClick(item)}
        />
      </CardContent>
    </Card>
  )
}

export default OSUsersCard
