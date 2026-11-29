// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/base/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/registry/base/ui/popover'

// Data Imports
import {
  MAIL_LABEL_NAV_ITEMS,
  MAIL_LABEL_STYLES
} from '@/registry/base/components/blocks/email-application-01/email-application-01'

// Type Imports
import type { EmailLabel } from '@/registry/base/components/blocks/email-application-01/email-application-01'

// Util Imports
import { cn } from '@/registry/base/lib/utils'

const LabelManager = ({ labels }: { labels: EmailLabel[] }) => {
  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button variant='ghost' size='icon' title='Manage labels'>
            <IconPlaceholder
              lucide='TagIcon'
              tabler='IconTag'
              hugeicons='Tag01Icon'
              phosphor='TagIcon'
              remixicon='RiPriceTag3Line'
              className='size-4'
            />
            <span className='sr-only'>Manage labels</span>
          </Button>
        }
      />
      <PopoverContent align='start' className='flex w-40 flex-col gap-1 p-1'>
        {MAIL_LABEL_NAV_ITEMS.map(labelItem => {
          const labelStyle = MAIL_LABEL_STYLES.find(labelStyleItem => labelStyleItem.id === labelItem.id)
          const isActive = labels.includes(labelItem.id)

          return (
            <Button
              key={labelItem.id}
              type='button'
              variant='ghost'
              size='sm'
              title={labelItem.label}
              className='w-full justify-start gap-2'
            >
              <span className={cn('size-2.5 shrink-0 rounded-full', labelStyle?.color)} />
              <span className='flex-1 text-left'>{labelItem.label}</span>
              {isActive && (
                <IconPlaceholder
                  lucide='CheckIcon'
                  tabler='IconCheck'
                  hugeicons='Tick02Icon'
                  phosphor='CheckIcon'
                  remixicon='RiCheckLine'
                  className='size-4 shrink-0'
                />
              )}
            </Button>
          )
        })}
      </PopoverContent>
    </Popover>
  )
}

export default LabelManager
