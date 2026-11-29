import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'

const IconButtonSoftDemo = () => {
  return (
    <Button
      size='icon'
      className='bg-green-600/10 text-green-600 hover:bg-green-600/20 focus-visible:border-green-600/40 focus-visible:ring-green-600/20 dark:bg-green-400/10 dark:text-green-400 dark:hover:bg-green-400/20 dark:focus-visible:border-green-400/40 dark:focus-visible:ring-green-400/40'
    >
      <IconPlaceholder
        lucide='CheckCheckIcon'
        tabler='IconChecks'
        hugeicons='TickDouble02Icon'
        phosphor='ChecksIcon'
        remixicon='RiCheckDoubleLine'
      />
      <span className='sr-only'>Check</span>
    </Button>
  )
}

export default IconButtonSoftDemo
