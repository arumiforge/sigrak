'use client'

import * as React from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut
} from '@/registry/radix/ui/command'
import { Button } from '@/registry/radix/ui/button'

const CommandDev = () => {
  const [open, setOpen] = React.useState(false)

  return (
    <div className='flex flex-col gap-4'>
      <Button onClick={() => setOpen(true)} variant='outline' size='icon'>
        <IconPlaceholder
          lucide='SearchIcon'
          tabler='IconSearch'
          hugeicons='SearchIcon'
          phosphor='MagnifyingGlassIcon'
          remixicon='RiSearchLine'
        />
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <Command>
          <CommandInput placeholder='Type a command or search...' />
          <CommandList>
            <CommandEmpty>No results found.</CommandEmpty>
            <CommandGroup heading='Code'>
              <CommandItem>
                <IconPlaceholder
                  lucide='GitBranchIcon'
                  tabler='IconGitBranch'
                  hugeicons='GitBranchIcon'
                  phosphor='GitBranchIcon'
                  remixicon='RiGitBranchLine'
                />
                <span>New Branch</span>
                <CommandShortcut>⌘B</CommandShortcut>
              </CommandItem>
              <CommandItem>
                <IconPlaceholder
                  lucide='GitCommitHorizontalIcon'
                  tabler='IconGitCommit'
                  hugeicons='GitCommitHorizontalIcon'
                  phosphor='GitCommitIcon'
                  remixicon='RiGitCommitLine'
                />
                <span>Commit Changes</span>
                <CommandShortcut>⌘⇧C</CommandShortcut>
              </CommandItem>
              <CommandItem>
                <IconPlaceholder
                  lucide='GitPullRequestIcon'
                  tabler='IconGitPullRequest'
                  hugeicons='GitPullRequestIcon'
                  phosphor='GitPullRequestIcon'
                  remixicon='RiGitPullRequestLine'
                />
                <span>Open Pull Request</span>
                <CommandShortcut>⌘P</CommandShortcut>
              </CommandItem>
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup heading='Run'>
              <CommandItem>
                <IconPlaceholder
                  lucide='PlayIcon'
                  tabler='IconPlayerPlay'
                  hugeicons='PlayIcon'
                  phosphor='PlayIcon'
                  remixicon='RiPlayLine'
                />
                <span>Run Project</span>
                <CommandShortcut>⌘R</CommandShortcut>
              </CommandItem>
              <CommandItem>
                <IconPlaceholder
                  lucide='SquareTerminalIcon'
                  tabler='IconTerminal2'
                  hugeicons='ComputerTerminal01Icon'
                  phosphor='TerminalWindowIcon'
                  remixicon='RiTerminalBoxLine'
                />
                <span>Open Terminal</span>
                <CommandShortcut>⌘`</CommandShortcut>
              </CommandItem>
              <CommandItem>
                <IconPlaceholder
                  lucide='BugIcon'
                  tabler='IconBug'
                  hugeicons='Bug01Icon'
                  phosphor='BugIcon'
                  remixicon='RiBugLine'
                />
                <span>Start Debugger</span>
                <CommandShortcut>⌘⇧D</CommandShortcut>
              </CommandItem>
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup heading='Deploy'>
              <CommandItem>
                <IconPlaceholder
                  lucide='RocketIcon'
                  tabler='IconRocket'
                  hugeicons='Rocket01Icon'
                  phosphor='RocketIcon'
                  remixicon='RiRocketLine'
                />
                <span>Deploy to Production</span>
                <CommandShortcut>⌘⇧P</CommandShortcut>
              </CommandItem>
              <CommandItem>
                <IconPlaceholder
                  lucide='CloudUploadIcon'
                  tabler='IconCloudUpload'
                  hugeicons='CloudUploadIcon'
                  phosphor='CloudArrowUpIcon'
                  remixicon='RiUploadCloudLine'
                />
                <span>Push to Staging</span>
                <CommandShortcut>⌘⇧S</CommandShortcut>
              </CommandItem>
              <CommandItem>
                <IconPlaceholder
                  lucide='EyeIcon'
                  tabler='IconEye'
                  hugeicons='ViewIcon'
                  phosphor='EyeIcon'
                  remixicon='RiEyeLine'
                />
                <span>Preview Build</span>
                <CommandShortcut>⌘⇧V</CommandShortcut>
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>
    </div>
  )
}

export default CommandDev
