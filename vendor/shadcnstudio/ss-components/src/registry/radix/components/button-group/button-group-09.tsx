import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'
import { ButtonGroup } from '@/registry/radix/ui/button-group'

const ButtonGroupActionsDemo = () => {
  return (
    <ButtonGroup>
      <Button variant='outline'>
        <IconPlaceholder
          lucide='SquarePenIcon'
          tabler='IconEdit'
          hugeicons='PencilEdit02Icon'
          phosphor='NotePencilIcon'
          remixicon='RiEditBoxLine'
        />
        Edit
      </Button>
      <Button variant='outline'>
        <IconPlaceholder
          lucide='CopyIcon'
          tabler='IconCopy'
          hugeicons='CopyIcon'
          phosphor='CopyIcon'
          remixicon='RiFileCopyLine'
        />
        Duplicate
      </Button>
      <Button variant='outline'>
        <IconPlaceholder
          lucide='Trash2Icon'
          tabler='IconTrash'
          hugeicons='Delete02Icon'
          phosphor='TrashIcon'
          remixicon='RiDeleteBinLine'
        />
        Delete
      </Button>
    </ButtonGroup>
  )
}

export default ButtonGroupActionsDemo
