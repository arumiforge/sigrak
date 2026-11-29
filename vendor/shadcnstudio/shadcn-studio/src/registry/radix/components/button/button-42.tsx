import * as motion from 'motion/react-client'

import { Button } from '@/registry/radix/ui/button'

const ButtonTapAnimationDemo = () => {
  return (
    <Button className='transition-none active:translate-y-0' asChild>
      <motion.button whileTap={{ scale: 0.85 }}>Tap Animation</motion.button>
    </Button>
  )
}

export default ButtonTapAnimationDemo
