import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'

const ButtonIconHoverDemo = () => {
  return (
    <Button className='group'>
      Get In Touch
      <IconPlaceholder
        lucide='ArrowRightIcon'
        tabler='IconArrowRight'
        hugeicons='ArrowRight02Icon'
        phosphor='ArrowRightIcon'
        remixicon='RiArrowRightLine'
        className='transition-transform duration-200 group-hover:translate-x-0.5'
      />
    </Button>
  )
}

export default ButtonIconHoverDemo
