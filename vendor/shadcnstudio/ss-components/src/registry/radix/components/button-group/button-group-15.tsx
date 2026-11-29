import * as motion from 'motion/react-client'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'
import { ButtonGroup } from '@/registry/radix/ui/button-group'

const ButtonGroupScaleDemo = () => {
  return (
    <ButtonGroup className='*:border-primary *:not-last:border-r-primary-foreground/30 *:bg-clip-border'>
      <Button className='transition-none active:translate-y-0' asChild>
        <motion.button whileTap={{ scale: 0.9 }}>
          <IconPlaceholder
            lucide='ChevronLeftIcon'
            tabler='IconChevronLeft'
            hugeicons='ArrowLeft01Icon'
            phosphor='CaretLeftIcon'
            remixicon='RiArrowLeftSLine'
          />
          Previous
        </motion.button>
      </Button>
      <Button className='transition-none active:translate-y-0' asChild>
        <motion.button whileTap={{ scale: 0.9 }}>
          Next
          <IconPlaceholder
            lucide='ChevronRightIcon'
            tabler='IconChevronRight'
            hugeicons='ArrowRight01Icon'
            phosphor='CaretRightIcon'
            remixicon='RiArrowRightSLine'
          />
        </motion.button>
      </Button>
    </ButtonGroup>
  )
}

export default ButtonGroupScaleDemo
