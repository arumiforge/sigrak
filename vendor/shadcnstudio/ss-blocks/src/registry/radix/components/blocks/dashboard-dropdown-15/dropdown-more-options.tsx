import type { ReactNode } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'

type Props = {
  trigger: ReactNode
  defaultOpen?: boolean
  align?: 'start' | 'center' | 'end'
}

const MoreOptionsDropdown = ({ defaultOpen, align, trigger }: Props) => {
  return (
    <DropdownMenu defaultOpen={defaultOpen}>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent className='w-60 p-2' align={align || 'end'}>
        <DropdownMenuItem className='gap-2 px-3 py-2.5 text-base'>
          <IconPlaceholder
            lucide='SettingsIcon'
            tabler='IconSettings'
            hugeicons='SettingsIcon'
            phosphor='GearIcon'
            remixicon='RiSettings3Line'
            className='text-foreground size-5'
          />
          Settings
        </DropdownMenuItem>
        <DropdownMenuItem className='gap-2 px-3 py-2.5 text-base'>
          <IconPlaceholder
            lucide='UnlinkIcon'
            tabler='IconUnlink'
            hugeicons='Unlink02Icon'
            phosphor='LinkBreakIcon'
            remixicon='RiLinkUnlinkM'
            className='text-foreground size-5'
          />
          Copy Link
        </DropdownMenuItem>
        <DropdownMenuItem className='gap-2 px-3 py-2.5 text-base'>
          <IconPlaceholder
            lucide='FoldersIcon'
            tabler='IconFolders'
            hugeicons='FoldersIcon'
            phosphor='FoldersIcon'
            remixicon='RiFoldersLine'
            className='text-foreground size-5'
          />
          Move to a Folder
        </DropdownMenuItem>
        <DropdownMenuItem className='gap-2 px-3 py-2.5 text-base'>
          <IconPlaceholder
            lucide='CopyIcon'
            tabler='IconCopy'
            hugeicons='CopyIcon'
            phosphor='CopyIcon'
            remixicon='RiFileCopyLine'
            className='text-foreground size-5'
          />
          Duplicate
        </DropdownMenuItem>
        <DropdownMenuItem className='gap-2 px-3 py-2.5 text-base'>
          <IconPlaceholder
            lucide='Trash2Icon'
            tabler='IconTrash'
            hugeicons='Delete02Icon'
            phosphor='TrashIcon'
            remixicon='RiDeleteBinLine'
            className='text-foreground size-5'
          />
          Move to Trash
        </DropdownMenuItem>
        <DropdownMenuItem className='gap-2 px-3 py-2.5 text-base'>
          <IconPlaceholder
            lucide='Undo2Icon'
            tabler='IconArrowBackUp'
            hugeicons='Undo03Icon'
            phosphor='ArrowUUpLeftIcon'
            remixicon='RiArrowGoBackLine'
            className='text-foreground size-5'
          />
          Undo
        </DropdownMenuItem>
        <DropdownMenuItem className='gap-2 px-3 py-2.5 text-base'>
          <IconPlaceholder
            lucide='UploadIcon'
            tabler='IconUpload'
            hugeicons='Upload01Icon'
            phosphor='UploadSimpleIcon'
            remixicon='RiUpload2Line'
            className='text-foreground size-5'
          />
          Export
        </DropdownMenuItem>
        <DropdownMenuItem className='gap-2 px-3 py-2.5 text-base'>
          <IconPlaceholder
            lucide='ChartNoAxesColumnIcon'
            tabler='IconChartBar'
            hugeicons='Chart01Icon'
            phosphor='ChartBar'
            remixicon='RiBarChartLine'
            className='text-foreground size-5'
          />
          Updates & Analytics
        </DropdownMenuItem>
        <DropdownMenuItem className='gap-2 px-3 py-2.5 text-base'>
          <IconPlaceholder
            lucide='GalleryHorizontalEndIcon'
            tabler='IconBrandAppgallery'
            hugeicons='GalleryHorizontalEndIcon'
            phosphor='ImagesSquareIcon'
            remixicon='RiGalleryLine'
            className='text-foreground size-5'
          />
          Version History
        </DropdownMenuItem>
        <DropdownMenuItem className='gap-2 px-3 py-2.5 text-base'>
          <IconPlaceholder
            lucide='InfoIcon'
            tabler='IconInfoCircle'
            hugeicons='InformationCircleIcon'
            phosphor='InfoIcon'
            remixicon='RiInformationLine'
            className='text-foreground size-5'
          />
          Report
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default MoreOptionsDropdown
