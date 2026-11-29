import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'

const ButtonIconDemo = () => {
  return (
    <div className='flex flex-wrap items-center gap-4'>
      <Button variant='outline'>
        <IconPlaceholder
          lucide='Undo2Icon'
          tabler='IconArrowBackUp'
          hugeicons='Undo03Icon'
          phosphor='ArrowUUpLeftIcon'
          remixicon='RiArrowGoBackLine'
        />
        Undo
      </Button>
      <Button variant='outline'>
        Redo
        <IconPlaceholder
          lucide='Redo2Icon'
          tabler='IconArrowForwardUp'
          hugeicons='Redo03Icon'
          phosphor='ArrowUUpRightIcon'
          remixicon='RiArrowGoForwardLine'
        />
      </Button>
    </div>
  )
}

export default ButtonIconDemo
