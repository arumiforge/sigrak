import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/base/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/registry/base/ui/collapsible'

const CollapsibleAnimatedDemo = () => {
  return (
    <Collapsible className='group flex w-full max-w-87.5 flex-col gap-2'>
      <div className='flex items-center justify-between gap-4 px-4'>
        <div className='text-sm font-semibold'>@peduarte starred 3 repositories</div>
        <CollapsibleTrigger
          render={
            <Button variant='ghost' size='icon-sm'>
              <IconPlaceholder
                lucide='ChevronsUpDownIcon'
                tabler='IconSelector'
                hugeicons='UnfoldMoreIcon'
                phosphor='CaretUpDownIcon'
                remixicon='RiExpandUpDownLine'
              />
              <span className='sr-only'>Toggle</span>
            </Button>
          }
        />
      </div>
      <div className='rounded-md border px-4 py-2 font-mono text-sm'>@radix-ui/primitives</div>
      <CollapsibleContent className='flex h-(--collapsible-panel-height) flex-col gap-2 overflow-hidden transition-all duration-300 data-ending-style:h-0 data-starting-style:h-0'>
        <div className='rounded-md border px-4 py-2 font-mono text-sm'>@radix-ui/colors</div>
        <div className='rounded-md border px-4 py-2 font-mono text-sm'>@stitches/react</div>
      </CollapsibleContent>
    </Collapsible>
  )
}

export default CollapsibleAnimatedDemo
