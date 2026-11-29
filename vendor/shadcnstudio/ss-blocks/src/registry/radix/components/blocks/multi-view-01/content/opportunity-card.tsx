// React Imports
import type { ReactNode } from 'react'

// Component Imports
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Card, CardContent } from '@/components/ui/card'

// Type Imports
import type { Opportunity, OpportunityIcons } from '@/components/shadcn-studio/blocks/multi-view-01/multi-view-01'

// Local Imports
import OpportunityRowActions from '@/components/shadcn-studio/blocks/multi-view-01/content/opportunity-row-actions'
import {
  formatCompactCurrency,
  formatDate
} from '@/components/shadcn-studio/blocks/multi-view-01/content/opportunity-meta'

type OpportunityCardProps = {
  opportunity: Opportunity
  icons: OpportunityIcons
  showActions?: boolean
  onOpen?: () => void
  onDelete?: () => void
}

const CardField = ({ icon, placeholder, children }: { icon: ReactNode; placeholder: string; children?: ReactNode }) => (
  <span className='flex min-w-0 items-center gap-1.5'>
    <span className='text-muted-foreground/70 flex size-3.5 shrink-0 items-center justify-center'>{icon}</span>
    {children ? (
      <span className='text-foreground/75 flex min-w-0 items-center gap-1.5 truncate text-[0.75rem] leading-[1.35rem]'>
        {children}
      </span>
    ) : (
      <span className='text-muted-foreground/45 truncate text-[0.75rem] leading-[1.35rem]'>{placeholder}</span>
    )}
  </span>
)

const OpportunityCard = ({ opportunity, icons, showActions = true, onOpen, onDelete }: OpportunityCardProps) => (
  <Card className='hover:border-primary/40 gap-0 border py-0 shadow-none ring-0 transition-colors'>
    <CardContent className='flex flex-col gap-2.5 p-3'>
      <div className='flex items-start gap-2'>
        <span className='min-w-0 flex-1 text-sm font-medium'>{opportunity.name}</span>
        {showActions ? (
          <OpportunityRowActions
            opportunityName={opportunity.name}
            icons={icons}
            triggerClassName='-mt-1 -mr-1'
            onOpen={onOpen}
            onDelete={onDelete}
          />
        ) : null}
      </div>

      <div className='flex flex-col gap-0.5'>
        <CardField icon={icons.columnAmount} placeholder='Amount'>
          <span className='tabular-nums'>{formatCompactCurrency(opportunity.amount)}</span>
        </CardField>

        <CardField icon={icons.columnCreatedBy} placeholder='Created by'>
          <Avatar className='size-4'>
            <AvatarImage
              src={`${opportunity.createdByAvatar}?width=32&format=auto`}
              alt={opportunity.createdByName}
              loading='lazy'
            />
            <AvatarFallback className='text-[8px]'>{opportunity.createdByName.slice(0, 2)}</AvatarFallback>
          </Avatar>
          <span className='truncate'>{opportunity.createdByName}</span>
        </CardField>

        <CardField icon={icons.columnCloseDate} placeholder='Close date'>
          {opportunity.closeDate ? <span>{formatDate(opportunity.closeDate)}</span> : null}
        </CardField>

        <CardField icon={icons.columnCompany} placeholder='Company'>
          {opportunity.companyName ? (
            <>
              <img
                src={`${opportunity.companyLogo}?width=32&format=auto`}
                alt={opportunity.companyName}
                loading='lazy'
                className='size-4 shrink-0 object-contain'
              />
              <span className='truncate'>{opportunity.companyName}</span>
            </>
          ) : null}
        </CardField>

        <CardField icon={icons.columnContact} placeholder='Point of Contact'>
          {opportunity.contactName ? (
            <>
              <Avatar className='size-4'>
                <AvatarImage
                  src={`${opportunity.contactAvatar}?width=32&format=auto`}
                  alt={opportunity.contactName}
                  loading='lazy'
                />
                <AvatarFallback className='text-[8px]'>{opportunity.contactName.slice(0, 2)}</AvatarFallback>
              </Avatar>
              <span className='truncate'>{opportunity.contactName}</span>
            </>
          ) : null}
        </CardField>
      </div>
    </CardContent>
  </Card>
)

export default OpportunityCard
