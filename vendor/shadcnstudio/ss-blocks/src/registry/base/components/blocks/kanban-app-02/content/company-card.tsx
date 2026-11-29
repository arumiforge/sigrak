'use client'

import type { ComponentProps, ReactNode } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { KanbanItem, KanbanItemHandle } from '@/components/ui/kanban-component'

import { cn } from '@/lib/utils'

import {
  COMPANY_INDUSTRY_LABELS,
  formatCompactCurrency,
  formatNumber,
  type Company
} from '@/components/shadcn-studio/blocks/kanban-app-02/content/company-configs'

function getInitials(name: string) {
  return name
    .split(' ')
    .map(part => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

const CompanyLogo = ({ company }: { company: Pick<Company, 'name' | 'logo'> }) => (
  <Avatar size='sm' className='shrink-0 rounded-sm bg-transparent *:rounded-sm after:border-0'>
    {company.logo && <AvatarImage src={company.logo} alt={company.name} className='bg-background object-contain' />}
    <AvatarFallback className='bg-muted text-muted-foreground rounded-sm'>{getInitials(company.name)}</AvatarFallback>
  </Avatar>
)

const FieldRow = ({ icon, value, placeholder }: { icon: ReactNode; value?: string; placeholder: string }) => (
  <span className='flex min-w-0 items-center gap-1.5'>
    {icon}
    <span
      className={cn(
        'truncate text-[0.75rem] leading-[1.35rem]',
        value ? 'text-foreground/75' : 'text-muted-foreground/45'
      )}
    >
      {value || placeholder}
    </span>
  </span>
)

interface CompanyCardProps extends Omit<ComponentProps<typeof KanbanItem>, 'value' | 'children'> {
  company: Company
  isOverlay?: boolean
  onOpen?: () => void
  onDelete?: () => void
}

export function CompanyCard({ company, isOverlay, onOpen, onDelete, className, ...props }: CompanyCardProps) {
  const address = [company.city, company.country].filter(Boolean).join(', ')

  const cardBody = (
    <Card className={cn('gap-0 py-0 shadow-none', isOverlay && 'rotate-1 shadow-xl')}>
      <CardContent className='flex flex-col gap-2.5 p-3'>
        <div className='flex items-start gap-2'>
          <CompanyLogo company={company} />
          <span
            className={cn(
              'min-w-0 flex-1 truncate text-sm font-medium',
              !company.name.trim() && 'text-muted-foreground'
            )}
          >
            {company.name.trim() || 'Untitled'}
          </span>

          {!isOverlay && (onOpen || onDelete) && (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant='ghost'
                    size='icon-sm'
                    aria-label={`Actions for ${company.name}`}
                    onClick={e => e.stopPropagation()}
                    onPointerDown={e => e.stopPropagation()}
                  />
                }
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
              <DropdownMenuContent align='end' className='w-40'>
                {onOpen && (
                  <DropdownMenuItem
                    onClick={e => {
                      e.stopPropagation()
                      onOpen()
                    }}
                  >
                    <IconPlaceholder
                      lucide='ExternalLinkIcon'
                      tabler='IconExternalLink'
                      hugeicons='LinkSquare02Icon'
                      phosphor='ArrowSquareOutIcon'
                      remixicon='RiExternalLinkLine'
                    />
                    Open
                  </DropdownMenuItem>
                )}
                {onOpen && onDelete && <DropdownMenuSeparator />}
                {onDelete && (
                  <DropdownMenuItem
                    variant='destructive'
                    onClick={e => {
                      e.stopPropagation()
                      onDelete()
                    }}
                  >
                    <IconPlaceholder
                      lucide='Trash2Icon'
                      tabler='IconTrash'
                      hugeicons='Delete02Icon'
                      phosphor='TrashIcon'
                      remixicon='RiDeleteBinLine'
                    />
                    Delete
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        <div className='flex flex-col gap-0.5'>
          <FieldRow
            icon={
              <IconPlaceholder
                lucide='GlobeIcon'
                tabler='IconWorld'
                hugeicons='Globe02Icon'
                phosphor='GlobeIcon'
                remixicon='RiGlobalLine'
                className='text-muted-foreground/70 size-3.5 shrink-0'
              />
            }
            value={company.domainName}
            placeholder='No domain'
          />
          <FieldRow
            icon={
              <IconPlaceholder
                lucide='BriefcaseIcon'
                tabler='IconBriefcase'
                hugeicons='Briefcase06Icon'
                phosphor='BriefcaseIcon'
                remixicon='RiBriefcaseLine'
                className='text-muted-foreground/70 size-3.5 shrink-0'
              />
            }
            value={company.industry ? COMPANY_INDUSTRY_LABELS[company.industry] : undefined}
            placeholder='No industry'
          />
          <FieldRow
            icon={
              <IconPlaceholder
                lucide='UsersIcon'
                tabler='IconUsers'
                hugeicons='UserMultiple03Icon'
                phosphor='UsersIcon'
                remixicon='RiGroupLine'
                className='text-muted-foreground/70 size-3.5 shrink-0'
              />
            }
            value={company.employees ? formatNumber(company.employees) : undefined}
            placeholder='-'
          />
          <FieldRow
            icon={
              <IconPlaceholder
                lucide='MapPinIcon'
                tabler='IconMapPin'
                hugeicons='Location01Icon'
                phosphor='MapPinIcon'
                remixicon='RiMapPinLine'
                className='text-muted-foreground/70 size-3.5 shrink-0'
              />
            }
            value={address}
            placeholder='No address'
          />
        </div>

        <div className='flex items-center justify-between gap-2 border-t pt-2'>
          {company.owner ? (
            <span className='flex min-w-0 items-center gap-1.5'>
              <Avatar size='sm' className='size-5 shrink-0 after:ring-0'>
                {company.owner.avatar && <AvatarImage src={company.owner.avatar} alt={company.owner.name} />}
                <AvatarFallback className='text-[10px]'>{getInitials(company.owner.name)}</AvatarFallback>
              </Avatar>
              <span className='text-foreground/70 truncate text-[0.75rem]'>{company.owner.name}</span>
            </span>
          ) : (
            <span className='text-muted-foreground/45 text-[0.75rem]'>Unassigned</span>
          )}

          {company.arr ? (
            <span className='text-foreground shrink-0 text-[0.8125rem] font-semibold tabular-nums'>
              {formatCompactCurrency(company.arr)}
            </span>
          ) : null}
        </div>
      </CardContent>
    </Card>
  )

  return (
    <KanbanItem value={company.id} className={cn('rounded-xl', className)} {...props}>
      {isOverlay ? cardBody : <KanbanItemHandle className='block cursor-grab'>{cardBody}</KanbanItemHandle>}
    </KanbanItem>
  )
}
