import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger
} from '@/registry/radix/ui/context-menu'

const ContextIconsDemo = () => {
  return (
    <ContextMenu>
      <div className='mt-4 flex w-full max-w-xs flex-col items-start gap-2'>
        <ContextMenuTrigger className='flex h-45 w-full items-center justify-center rounded-xl border border-dashed text-sm'>
          Right click here
        </ContextMenuTrigger>
        <div className='text-muted-foreground text-sm font-medium'>Menu with icons</div>
      </div>
      <ContextMenuContent>
        <ContextMenuGroup>
          <ContextMenuItem>
            <IconPlaceholder
              lucide='CopyIcon'
              tabler='IconCopy'
              hugeicons='CopyIcon'
              phosphor='CopyIcon'
              remixicon='RiFileCopyLine'
            />
            Duplicate
          </ContextMenuItem>
          <ContextMenuItem>
            <IconPlaceholder
              lucide='ScissorsIcon'
              tabler='IconScissors'
              hugeicons='ScissorIcon'
              phosphor='ScissorsIcon'
              remixicon='RiScissorsLine'
            />
            Rename
          </ContextMenuItem>
          <ContextMenuItem>
            <IconPlaceholder
              lucide='ClipboardPasteIcon'
              tabler='IconClipboard'
              hugeicons='ClipboardPasteIcon'
              phosphor='ClipboardIcon'
              remixicon='RiClipboardLine'
            />
            Move to Folder
          </ContextMenuItem>
        </ContextMenuGroup>
        <ContextMenuSeparator />
        <ContextMenuGroup>
          <ContextMenuItem variant='destructive'>
            <IconPlaceholder
              lucide='TrashIcon'
              tabler='IconTrash'
              hugeicons='Delete01Icon'
              phosphor='TrashSimpleIcon'
              remixicon='RiDeleteBin7Line'
            />
            Remove from Library
          </ContextMenuItem>
        </ContextMenuGroup>
      </ContextMenuContent>
    </ContextMenu>
  )
}

export default ContextIconsDemo
