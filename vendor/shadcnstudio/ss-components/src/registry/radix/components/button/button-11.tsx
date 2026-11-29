import { Button } from '@/registry/radix/ui/button'

const ButtonGradientDemo = () => {
  return (
    <Button className='from-primary via-primary/60 to-primary border-0 bg-transparent bg-linear-to-r bg-size-[200%_auto] hover:bg-transparent hover:bg-position-[99%_center]'>
      Get Started
    </Button>
  )
}

export default ButtonGradientDemo
