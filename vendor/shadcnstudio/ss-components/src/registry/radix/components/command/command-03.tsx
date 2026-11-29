import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut
} from '@/registry/radix/ui/command'

const CommandRepoOps = () => {
  return (
    <Command className='max-w-sm rounded-lg border'>
      <CommandInput placeholder='Switch Repository or operations...' />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading='Repositories'>
          <CommandItem>
            <IconPlaceholder
              lucide='FolderOpenIcon'
              tabler='IconFolderOpen'
              hugeicons='Folder02Icon'
              phosphor='FolderOpenIcon'
              remixicon='RiFolderOpenLine'
            />
            <span>design-system</span>
          </CommandItem>
          <CommandItem>
            <IconPlaceholder
              lucide='GitBranchIcon'
              tabler='IconGitBranch'
              hugeicons='GitBranchIcon'
              phosphor='GitBranchIcon'
              remixicon='RiGitBranchLine'
            />
            <span>feature/dashboard-v2</span>
          </CommandItem>
          <CommandItem>
            <IconPlaceholder
              lucide='StarIcon'
              tabler='IconStar'
              hugeicons='StarIcon'
              phosphor='StarIcon'
              remixicon='RiStarLine'
            />
            <span>StarIconred Projects</span>
            <CommandShortcut>⌘S</CommandShortcut>
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading='Operations'>
          <CommandItem>
            <IconPlaceholder
              lucide='TagIcon'
              tabler='IconTag'
              hugeicons='Tag01Icon'
              phosphor='TagIcon'
              remixicon='RiPriceTag3Line'
            />
            <span>Create Release TagIcon</span>
          </CommandItem>
          <CommandItem>
            <IconPlaceholder
              lucide='CopyIcon'
              tabler='IconCopy'
              hugeicons='CopyIcon'
              phosphor='CopyIcon'
              remixicon='RiFileCopyLine'
            />
            <span>Duplicate Project</span>
            <CommandShortcut>⌘D</CommandShortcut>
          </CommandItem>
          <CommandItem>
            <IconPlaceholder
              lucide='Share2Icon'
              tabler='IconShare'
              hugeicons='Share08Icon'
              phosphor='ShareNetworkIcon'
              remixicon='RiShare2Line'
            />
            <span>Share Link</span>
            <CommandShortcut>⌘L</CommandShortcut>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  )
}

export default CommandRepoOps
