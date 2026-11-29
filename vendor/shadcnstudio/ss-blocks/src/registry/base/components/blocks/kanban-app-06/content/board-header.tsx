'use client'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'

interface BoardHeaderProps {
  count: number
  onAddDeal: () => void
}

export function BoardHeader({ count, onAddDeal }: BoardHeaderProps) {
  return (
    <div className='flex shrink-0 items-center justify-between gap-2 p-3 2xl:px-6'>
      <div className='flex items-center gap-2'>
        <h2 className='truncate text-base font-semibold'>Sales Pipeline</h2>
        <span className='text-muted-foreground text-sm tabular-nums'>{count}</span>
      </div>

      <div className='flex shrink-0 items-center gap-1.5'>
        <Button size='sm' onClick={onAddDeal}>
          <IconPlaceholder
            lucide='PlusIcon'
            tabler='IconPlus'
            hugeicons='PlusSignIcon'
            phosphor='PlusIcon'
            remixicon='RiAddLine'
            className='size-3.5'
          />
          <span className='max-sm:hidden'>New deal</span>
        </Button>
      </div>
    </div>
  )
}
