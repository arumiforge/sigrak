'use client'

import { useState } from 'react'
import type { ReactNode } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { BarList } from '@/components/ui/bar-list'
import { Dialog, DialogContent, DialogFooter, DialogTitle } from '@/components/ui/dialog'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'

type Props = {
  trigger: ReactNode
  title: string
  value: string
  customerData: {
    name: string
    value: number
  }[]
  className?: string
}

const DataDialog = ({ trigger, title, value, customerData, className }: Props) => {
  const [open, setOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const filteredData = customerData.filter(item => item.name.toLowerCase().includes(searchQuery.toLowerCase()))

  return (
    <div className={className}>
      <div onClick={() => setOpen(true)}>{trigger}</div>
      <Dialog
        open={open}
        onOpenChange={isOpen => {
          setOpen(isOpen)
          if (!isOpen) setSearchQuery('')
        }}
      >
        <DialogContent className='sm:max-w-lg' showCloseButton={false}>
          <DialogTitle>
            <InputGroup>
              <InputGroupAddon>
                <IconPlaceholder
                  lucide='SearchIcon'
                  tabler='IconSearch'
                  hugeicons='SearchIcon'
                  phosphor='MagnifyingGlassIcon'
                  remixicon='RiSearchLine'
                  className='size-4'
                />
              </InputGroupAddon>
              <InputGroupInput
                placeholder='Search by name or value...'
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
            </InputGroup>
          </DialogTitle>
          <div className='flex items-center justify-between text-sm'>
            <span className='font-medium'>{title}</span>
            <span className='text-muted-foreground uppercase'>{value}</span>
          </div>
          <div className='h-96 overflow-y-auto px-6 pb-4'>
            {filteredData.length > 0 ? (
              <BarList
                data={filteredData}
                valueFormatter={value => value.toString()}
                barClassName='bg-chart-2'
                labelClassName='max-sm:line-clamp-1 max-sm:max-w-40'
                barGap={8}
                barHeight={35}
              />
            ) : (
              <p className='text-muted-foreground flex h-full items-center justify-center text-sm'>No results.</p>
            )}
          </div>
          <DialogFooter>
            <button
              className='bg-background text-foreground hover:bg-muted w-full rounded-md border py-2 text-sm font-medium shadow-sm'
              onClick={() => {
                setSearchQuery('')
                setOpen(false)
              }}
            >
              Go back
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default DataDialog
