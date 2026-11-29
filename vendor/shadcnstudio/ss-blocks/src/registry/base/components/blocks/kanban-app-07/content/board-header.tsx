'use client'

// Component Imports
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { AssigneeFilter } from '@/components/shadcn-studio/blocks/kanban-app-07/content/assignee-filter'
import { ColumnEditDialog } from '@/components/shadcn-studio/blocks/kanban-app-07/content/column-edit-dialog'
import {
  featureAssignees,
  featureTabOptions,
  type FeatureTab
} from '@/components/shadcn-studio/blocks/kanban-app-07/content/feature-configs'

interface BoardHeaderProps {
  activeTab: FeatureTab
  onTabChange: (tab: FeatureTab) => void
  selectedAssigneeId: string
  onSelectAssignee: (assigneeId: string) => void
  onAddColumn: (title: string) => void
  validateColumn?: (title: string) => string | undefined
}

export function BoardHeader({
  activeTab,
  onTabChange,
  selectedAssigneeId,
  onSelectAssignee,
  onAddColumn,
  validateColumn
}: BoardHeaderProps) {
  return (
    <div className='flex flex-col gap-3 p-3 2xl:px-6'>
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <Tabs value={activeTab} onValueChange={value => onTabChange(value as FeatureTab)}>
          <TabsList>
            {featureTabOptions.map(option => (
              <TabsTrigger key={option.value} value={option.value}>
                {option.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className='flex items-center gap-1.5'>
          <AssigneeFilter
            assignees={featureAssignees}
            selectedAssigneeId={selectedAssigneeId}
            onSelectAssignee={onSelectAssignee}
          />

          <ColumnEditDialog onAdd={onAddColumn} validate={validateColumn} />
        </div>
      </div>
    </div>
  )
}
