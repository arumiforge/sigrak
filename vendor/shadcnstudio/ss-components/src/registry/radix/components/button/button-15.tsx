import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'

const ButtonDiscardDemo = () => {
  return (
    <Button
      variant='outline'
      className='border-destructive text-destructive hover:bg-destructive/10 hover:text-destructive focus-visible:border-destructive focus-visible:ring-destructive/20 dark:border-destructive dark:hover:bg-destructive/10 dark:focus-visible:ring-destructive/40'
    >
      <IconPlaceholder
        lucide='Trash2Icon'
        tabler='IconTrash'
        hugeicons='Delete02Icon'
        phosphor='TrashIcon'
        remixicon='RiDeleteBinLine'
      />
      Discard
    </Button>
  )
}

export default ButtonDiscardDemo
