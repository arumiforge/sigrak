import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/base/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuSeparator,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/registry/base/ui/dropdown-menu'

const DropdownMenuAlignStartDemo = () => {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant='outline'>Align Start</Button>} />
      <DropdownMenuContent className='w-34'>
        <DropdownMenuGroup>
          <DropdownMenuItem>
            <IconPlaceholder
              lucide='PencilLineIcon'
              tabler='IconEdit'
              hugeicons='Edit04Icon'
              phosphor='PencilLineIcon'
              remixicon='RiEdit2Line'
            />
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem>
            <IconPlaceholder
              lucide='UploadIcon'
              tabler='IconUpload'
              hugeicons='Upload01Icon'
              phosphor='UploadSimpleIcon'
              remixicon='RiUpload2Line'
            />
            Share
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant='destructive'>
            <IconPlaceholder
              lucide='Trash2Icon'
              tabler='IconTrash'
              hugeicons='Delete02Icon'
              phosphor='TrashIcon'
              remixicon='RiDeleteBinLine'
            />
            <span>Delete</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default DropdownMenuAlignStartDemo
