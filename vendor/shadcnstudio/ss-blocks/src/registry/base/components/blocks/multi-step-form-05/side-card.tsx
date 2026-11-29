'use client'

import { useState } from 'react'

import type { ReactNode } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { cn } from '@/lib/utils'

type SideCardProps = {
  title: string
  icon: ReactNode
  defaultOpen?: boolean
  children: ReactNode
}

const SideCard = ({ title, icon, defaultOpen = true, children }: SideCardProps) => {
  const [isOpen, setIsOpen] = useState(defaultOpen)

  return (
    <Card className='h-fit gap-0 py-0'>
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CardHeader className='flex flex-wrap items-center justify-between gap-2 py-4'>
          <CardTitle className='flex items-center gap-2'>
            <span className='text-muted-foreground [&>svg]:size-4'>{icon}</span>
            {title}
          </CardTitle>
          <CollapsibleTrigger
            render={
              <Button variant='ghost' size='icon' className='size-7' aria-label={isOpen ? 'Collapse' : 'Expand'} />
            }
          >
            <IconPlaceholder
              lucide='ChevronDownIcon'
              tabler='IconChevronDown'
              hugeicons='ArrowDown01Icon'
              phosphor='CaretDownIcon'
              remixicon='RiArrowDownSLine'
              className={cn('size-4 transition-transform', isOpen && 'rotate-180')}
            />
          </CollapsibleTrigger>
        </CardHeader>
        <CollapsibleContent>
          <CardContent className='pb-4'>{children}</CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  )
}

export default SideCard
