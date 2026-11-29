import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger
} from '@/registry/radix/ui/context-menu'

import { Button } from '@/registry/radix/ui/button'
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/registry/radix/ui/sheet'

const ContextSheetDemo = () => {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant='outline'>File Actions</Button>
      </SheetTrigger>
      <SheetContent className='p-6' side='top'>
        <div className='mx-auto max-w-lg'>
          <SheetTitle className='text-lg font-medium'>Document : Project Plan.md</SheetTitle>
          <p className='text-muted-foreground mb-4 text-sm'>Size: 42 KB · Modified: 2 days ago</p>

          <ContextMenu>
            <div className='flex w-full flex-col items-start gap-2'>
              <ContextMenuTrigger className='flex h-30 w-full items-center justify-center gap-3 rounded-xl border border-dashed p-6 text-sm'>
                <div>
                  <div className='font-medium'>Project Plan.md</div>
                  <div className='text-muted-foreground text-xs'>Right click for actions</div>
                </div>
              </ContextMenuTrigger>
              <div className='text-muted-foreground text-sm font-medium'>Menu inside a sheet</div>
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
                    lucide='ClipboardPasteIcon'
                    tabler='IconClipboard'
                    hugeicons='ClipboardPasteIcon'
                    phosphor='ClipboardIcon'
                    remixicon='RiClipboardLine'
                  />
                  Download
                </ContextMenuItem>
                <ContextMenuItem>
                  <IconPlaceholder
                    lucide='ScissorsIcon'
                    tabler='IconScissors'
                    hugeicons='ScissorIcon'
                    phosphor='ScissorsIcon'
                    remixicon='RiScissorsLine'
                  />
                  Move to Folder
                </ContextMenuItem>
              </ContextMenuGroup>

              <ContextMenuSeparator />

              <ContextMenuGroup>
                <ContextMenuItem>
                  <IconPlaceholder
                    lucide='CopyIcon'
                    tabler='IconCopy'
                    hugeicons='CopyIcon'
                    phosphor='CopyIcon'
                    remixicon='RiFileCopyLine'
                  />
                  Share Link
                </ContextMenuItem>
                <ContextMenuItem>
                  <IconPlaceholder
                    lucide='ClipboardPasteIcon'
                    tabler='IconClipboard'
                    hugeicons='ClipboardPasteIcon'
                    phosphor='ClipboardIcon'
                    remixicon='RiClipboardLine'
                  />
                  Open in New Tab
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
        </div>
      </SheetContent>
    </Sheet>
  )
}

export default ContextSheetDemo
