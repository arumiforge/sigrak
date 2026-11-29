import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Kbd } from '@/registry/radix/ui/kbd'

const KbdSpecialKeyDemo = () => {
  return (
    <div className='flex flex-col items-center gap-6'>
      {/* Arrow keys */}
      <div className='w-full'>
        <span className='text-muted-foreground mb-2 block text-sm font-medium'>Arrow Keys</span>
        <div className='flex items-center justify-center'>
          <div className='grid grid-cols-3 gap-2'>
            <div />
            <div className='flex items-center justify-center'>
              <Kbd className='size-6'>
                <IconPlaceholder
                  lucide='ArrowUpIcon'
                  tabler='IconArrowUp'
                  hugeicons='ArrowUp02Icon'
                  phosphor='ArrowUpIcon'
                  remixicon='RiArrowUpLine'
                />
              </Kbd>
            </div>
            <div />

            <div className='flex items-center justify-center'>
              <Kbd className='size-6'>
                <IconPlaceholder
                  lucide='ArrowLeftIcon'
                  tabler='IconArrowLeft'
                  hugeicons='ArrowLeft02Icon'
                  phosphor='ArrowLeftIcon'
                  remixicon='RiArrowLeftLine'
                />
              </Kbd>
            </div>
            <div className='flex items-center justify-center'>
              <Kbd className='size-6'>●</Kbd>
            </div>
            <div className='flex items-center justify-center'>
              <Kbd className='size-6'>
                <IconPlaceholder
                  lucide='ArrowRightIcon'
                  tabler='IconArrowRight'
                  hugeicons='ArrowRight02Icon'
                  phosphor='ArrowRightIcon'
                  remixicon='RiArrowRightLine'
                />
              </Kbd>
            </div>

            <div />
            <div className='flex items-center justify-center'>
              <Kbd className='size-6'>
                <IconPlaceholder
                  lucide='ArrowDownIcon'
                  tabler='IconArrowDown'
                  hugeicons='ArrowDown02Icon'
                  phosphor='ArrowDownIcon'
                  remixicon='RiArrowDownLine'
                />
              </Kbd>
            </div>
            <div />
          </div>
        </div>
      </div>

      {/* Number keys row */}
      <div className='w-full'>
        <span className='text-muted-foreground mb-2 block text-sm font-medium'>Number Keys</span>
        <div className='flex flex-wrap gap-2'>
          <Kbd>0</Kbd>
          <Kbd>1</Kbd>
          <Kbd>2</Kbd>
          <Kbd>3</Kbd>
          <Kbd>4</Kbd>
          <Kbd>5</Kbd>
          <Kbd>6</Kbd>
          <Kbd>7</Kbd>
          <Kbd>8</Kbd>
          <Kbd>9</Kbd>
        </div>
      </div>
    </div>
  )
}

export default KbdSpecialKeyDemo
