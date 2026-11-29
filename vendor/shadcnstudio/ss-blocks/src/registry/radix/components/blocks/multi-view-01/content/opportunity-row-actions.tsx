// Component Imports
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'

// Type Imports
import type { OpportunityIcons } from '@/components/shadcn-studio/blocks/multi-view-01/multi-view-01'

type OpportunityRowActionsProps = {
  opportunityName: string
  icons: OpportunityIcons
  triggerClassName?: string
  onOpen?: () => void
  onDelete?: () => void
}

const OpportunityRowActions = ({
  opportunityName,
  icons,
  triggerClassName,
  onOpen,
  onDelete
}: OpportunityRowActionsProps) => (
  <DropdownMenu>
    <DropdownMenuTrigger asChild onClick={event => event.stopPropagation()}>
      <Button variant='ghost' size='icon-sm' aria-label={`Actions for ${opportunityName}`} className={triggerClassName}>
        {icons.more}
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align='end' className='w-36'>
      <DropdownMenuItem
        onClick={event => {
          event.stopPropagation()
          onOpen?.()
        }}
      >
        {icons.externalLink}
        Open
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem
        variant='destructive'
        onClick={event => {
          event.stopPropagation()
          onDelete?.()
        }}
      >
        {icons.delete}
        Delete
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
)

export default OpportunityRowActions
