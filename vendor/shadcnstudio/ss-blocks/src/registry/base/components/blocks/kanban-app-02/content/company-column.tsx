'use client'

import type { ComponentProps } from 'react'
import { useRef, useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { KanbanColumn, KanbanColumnContent, KanbanColumnHandle } from '@/components/ui/kanban-component'
import { CompanyCard } from '@/components/shadcn-studio/blocks/kanban-app-02/content/company-card'

import { cn } from '@/lib/utils'

import {
  BADGE_TONES,
  type BadgeTone,
  type Company
} from '@/components/shadcn-studio/blocks/kanban-app-02/content/company-configs'

function AddCompanyControl({ onAdd }: { onAdd: (name: string) => void }) {
  const [open, setOpen] = useState(false)
  const [value, setValue] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  function handleOpen() {
    setOpen(true)
    setTimeout(() => inputRef.current?.focus(), 0)
  }

  function handleConfirm() {
    const trimmed = value.trim()

    if (trimmed) onAdd(trimmed)

    setValue('')
    setOpen(false)
  }

  function handleCancel() {
    setValue('')
    setOpen(false)
  }

  if (!open) {
    return (
      <button
        type='button'
        onClick={handleOpen}
        className='text-muted-foreground hover:bg-muted hover:text-foreground flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-sm transition-colors'
      >
        <IconPlaceholder
          lucide='PlusIcon'
          tabler='IconPlus'
          hugeicons='PlusSignIcon'
          phosphor='PlusIcon'
          remixicon='RiAddLine'
          className='size-3.5'
        />
        Add company
      </button>
    )
  }

  return (
    <div className='flex flex-col gap-2'>
      <Input
        ref={inputRef}
        value={value}
        onChange={e => setValue(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Enter') handleConfirm()
          if (e.key === 'Escape') handleCancel()
        }}
        placeholder='Company name'
        className='bg-card'
      />
      <div className='flex items-center gap-1.5'>
        <Button size='sm' onClick={handleConfirm} disabled={!value.trim()}>
          Add company
        </Button>
        <Button size='sm' variant='outline' onClick={handleCancel}>
          Cancel
        </Button>
      </div>
    </div>
  )
}

interface CompanyColumnProps extends Omit<ComponentProps<typeof KanbanColumn>, 'children'> {
  title: string
  tone: BadgeTone
  companies: Company[]
  isOverlay?: boolean
  onEditStage?: (stageId: string) => void
  onDeleteStage?: (stageId: string) => void
  onOpenCompany?: (companyId: string) => void
  onDeleteCompany?: (companyId: string) => void
  onAddCompany?: (stageId: string, name: string) => void
}

export function CompanyColumn({
  value,
  title,
  tone,
  companies,
  isOverlay,
  onEditStage,
  onDeleteStage,
  onOpenCompany,
  onDeleteCompany,
  onAddCompany,
  ...props
}: CompanyColumnProps) {
  return (
    <KanbanColumn value={value} {...props}>
      <Card className='bg-muted/50 w-72 shrink-0 gap-0 py-2.5'>
        <CardHeader className='flex items-center justify-between px-2.5'>
          <div className='flex min-w-0 items-center gap-2'>
            <Badge variant='secondary' className={cn('shrink-0', BADGE_TONES[tone])}>
              {title}
            </Badge>
            <Badge variant='outline'>{companies.length}</Badge>
          </div>

          {!isOverlay && (
            <div className='flex items-center gap-1'>
              <KanbanColumnHandle
                render={handleProps => (
                  <Button
                    {...handleProps}
                    size='icon-sm'
                    variant='ghost'
                    aria-label={`Reorder ${title}`}
                    className='text-muted-foreground'
                  >
                    <IconPlaceholder
                      lucide='GripVerticalIcon'
                      tabler='IconGripVertical'
                      hugeicons='DragDropVerticalIcon'
                      phosphor='DotsSixVerticalIcon'
                      remixicon='RiDraggable'
                      className='size-3.5'
                    />
                  </Button>
                )}
              />

              <DropdownMenu>
                <DropdownMenuTrigger
                  render={<Button size='icon-sm' variant='ghost' aria-label={`${title} stage actions`} />}
                >
                  <IconPlaceholder
                    lucide='EllipsisVerticalIcon'
                    tabler='IconDotsVertical'
                    hugeicons='MoreVerticalCircle01Icon'
                    phosphor='DotsThreeVerticalIcon'
                    remixicon='RiMore2Line'
                    className='size-3.5'
                  />
                </DropdownMenuTrigger>
                <DropdownMenuContent align='end' className='w-44'>
                  {onEditStage && (
                    <DropdownMenuItem onClick={() => onEditStage(value)}>
                      <IconPlaceholder
                        lucide='PencilIcon'
                        tabler='IconPencil'
                        hugeicons='Edit03Icon'
                        phosphor='PencilIcon'
                        remixicon='RiPencilLine'
                      />
                      Rename & colour
                    </DropdownMenuItem>
                  )}
                  {onDeleteStage && (
                    <DropdownMenuItem variant='destructive' onClick={() => onDeleteStage(value)}>
                      <IconPlaceholder
                        lucide='Trash2Icon'
                        tabler='IconTrash'
                        hugeicons='Delete02Icon'
                        phosphor='TrashIcon'
                        remixicon='RiDeleteBinLine'
                      />
                      Delete stage
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}
        </CardHeader>

        <CardContent className='flex flex-col gap-2.5 px-2.5 pt-2.5'>
          <KanbanColumnContent
            value={value}
            items={companies.map(company => company.id)}
            className={cn('flex min-h-2 flex-col gap-2.5', companies.length === 0 && 'min-h-16')}
          >
            {companies.map(company => (
              <CompanyCard
                key={company.id}
                company={company}
                isOverlay={isOverlay}
                onOpen={!isOverlay && onOpenCompany ? () => onOpenCompany(company.id) : undefined}
                onDelete={!isOverlay && onDeleteCompany ? () => onDeleteCompany(company.id) : undefined}
              />
            ))}
          </KanbanColumnContent>

          {!isOverlay && onAddCompany && <AddCompanyControl onAdd={name => onAddCompany(value, name)} />}
        </CardContent>
      </Card>
    </KanbanColumn>
  )
}
