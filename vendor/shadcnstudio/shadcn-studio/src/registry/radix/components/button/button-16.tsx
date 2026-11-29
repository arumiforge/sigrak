import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'

const ButtonGhostDemo = () => {
  return (
    <Button variant='ghost' className='group'>
      <IconPlaceholder
        lucide='ArrowLeftIcon'
        tabler='IconArrowLeft'
        hugeicons='ArrowLeft02Icon'
        phosphor='ArrowLeftIcon'
        remixicon='RiArrowLeftLine'
        className='transition-transform duration-200 group-hover:-translate-x-0.5'
      />
      Go to settings
    </Button>
  )
}

export default ButtonGhostDemo
