'use client'

// React Imports
import type { ReactNode } from 'react'
import { useState } from 'react'

// Component Imports
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

// Local Imports
import OpportunitiesCalendar from '@/components/shadcn-studio/blocks/multi-view-01/content/opportunities-calendar'
import OpportunitiesKanban from '@/components/shadcn-studio/blocks/multi-view-01/content/opportunities-kanban'
import OpportunitiesTable from '@/components/shadcn-studio/blocks/multi-view-01/content/opportunities-table'
import OpportunityFormSheet from '@/components/shadcn-studio/blocks/multi-view-01/content/opportunity-form-sheet'
import { STAGE_ORDER } from '@/components/shadcn-studio/blocks/multi-view-01/content/opportunity-meta'

export type OpportunityStage = string

export type Opportunity = {
  id: string
  name: string
  amount: number
  createdByName: string
  createdByAvatar: string
  closeDate?: string
  companyName?: string
  companyLogo?: string
  contactName?: string
  contactAvatar?: string
  stage: OpportunityStage
  outcome?: string
  probability?: number
  source?: string
  createdAt?: string
  ownerName?: string
  ownerAvatar?: string
}

export type OpportunityIcons = Record<
  | 'target'
  | 'viewTable'
  | 'viewKanban'
  | 'viewCalendar'
  | 'plus'
  | 'columnName'
  | 'columnAmount'
  | 'columnCreatedBy'
  | 'columnCloseDate'
  | 'columnCompany'
  | 'columnContact'
  | 'clear'
  | 'export'
  | 'delete'
  | 'externalLink'
  | 'more'
  | 'outcome'
  | 'probability'
  | 'source'
  | 'edit'
  | 'dragHandle'
  | 'chevronLeft'
  | 'chevronRight',
  ReactNode
>

type MultiView01Props = {
  opportunities: Opportunity[]
  icons: OpportunityIcons
}

const MultiView01 = ({ opportunities: initialOpportunities, icons }: MultiView01Props) => {
  const [view, setView] = useState<string>('table')
  const [opportunities, setOpportunities] = useState<Opportunity[]>(initialOpportunities)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [draftOpportunity, setDraftOpportunity] = useState<Opportunity | null>(null)

  const handleDeleteOpportunity = (id: string) =>
    setOpportunities(previous => previous.filter(opportunity => opportunity.id !== id))

  const handleSaveOpportunity = (id: string, updates: Partial<Omit<Opportunity, 'id'>>) =>
    setOpportunities(previous => {
      const exists = previous.some(item => item.id === id)

      if (exists) return previous.map(item => (item.id === id ? { ...item, ...updates } : item))

      return [...previous, { id, ...updates } as Opportunity]
    })

  const handleAddNew = () => {
    const id = `opportunity-${Date.now()}-${Math.round(Math.random() * 1000)}`

    setDraftOpportunity({ id, name: '', amount: 0, createdByName: 'You', createdByAvatar: '', stage: STAGE_ORDER[0] })
    setActiveId(id)
  }

  const closeSheet = () => {
    setActiveId(null)
    setDraftOpportunity(null)
  }

  const activeOpportunity =
    opportunities.find(opportunity => opportunity.id === activeId) ??
    (draftOpportunity?.id === activeId ? draftOpportunity : null)

  const viewTabs = [
    { value: 'table', label: 'Table', icon: icons.viewTable },
    { value: 'kanban', label: 'Kanban', icon: icons.viewKanban },
    { value: 'calendar', label: 'Calendar', icon: icons.viewCalendar }
  ]

  return (
    <div className='bg-background flex min-h-full w-full flex-col overflow-hidden'>
      <Tabs value={view} onValueChange={setView} className='flex min-h-0 flex-1 flex-col gap-0'>
        <div className='flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3 sm:px-6'>
          <div className='flex items-center gap-2'>
            {icons.target}
            <h2 className='text-sm font-semibold'>
              All Opportunities <span className='text-muted-foreground font-normal'>· {opportunities.length}</span>
            </h2>
          </div>

          <div className='flex items-center gap-2'>
            <TabsList className='bg-muted h-8 rounded-lg p-1'>
              {viewTabs.map(tab => (
                <TabsTrigger
                  key={tab.value}
                  value={tab.value}
                  className='gap-1.5 rounded-md px-2.5 text-xs font-medium data-active:shadow-xs!'
                >
                  {tab.icon}
                  <span className='max-sm:hidden'>{tab.label}</span>
                </TabsTrigger>
              ))}
            </TabsList>

            <Button size='sm' type='button' onClick={handleAddNew}>
              {icons.plus}
              <span className='max-sm:hidden'>Add New</span>
            </Button>
          </div>
        </div>

        <TabsContent value='table' className='min-h-0 overflow-auto p-4 sm:p-6'>
          <OpportunitiesTable
            opportunities={opportunities}
            icons={icons}
            onDeleteOpportunity={handleDeleteOpportunity}
            onOpenOpportunity={setActiveId}
          />
        </TabsContent>

        <TabsContent value='kanban' className='min-h-0 overflow-auto p-4 sm:p-6'>
          <OpportunitiesKanban
            opportunities={opportunities}
            onOpportunitiesChange={setOpportunities}
            onDeleteOpportunity={handleDeleteOpportunity}
            onOpenOpportunity={setActiveId}
            icons={icons}
          />
        </TabsContent>

        <TabsContent value='calendar' className='min-h-0 overflow-auto p-4 sm:p-6'>
          <OpportunitiesCalendar opportunities={opportunities} onOpportunitiesChange={setOpportunities} icons={icons} />
        </TabsContent>
      </Tabs>

      <OpportunityFormSheet
        opportunity={activeOpportunity}
        open={Boolean(activeOpportunity)}
        onOpenChange={isOpen => {
          if (!isOpen) closeSheet()
        }}
        icons={icons}
        onSave={handleSaveOpportunity}
        onDelete={id => {
          handleDeleteOpportunity(id)
          closeSheet()
        }}
      />
    </div>
  )
}

export default MultiView01
