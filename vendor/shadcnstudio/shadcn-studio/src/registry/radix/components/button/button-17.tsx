import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'

const ButtonLoadingDemo = () => {
  return (
    <Button disabled>
      <IconPlaceholder
        lucide='LoaderCircleIcon'
        tabler='IconLoader2'
        hugeicons='RefreshIcon'
        phosphor='CircleNotchIcon'
        remixicon='RiLoader4Line'
        className='animate-spin'
      />
      Loading
    </Button>
  )
}

export default ButtonLoadingDemo
