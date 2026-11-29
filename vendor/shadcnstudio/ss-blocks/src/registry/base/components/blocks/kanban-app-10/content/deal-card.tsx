'use client'

// React Imports
import type { ComponentProps, ReactNode } from 'react'

// Component Imports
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
import {
  ringTones,
  formatCompactCurrency,
  formatDate,
  type BadgeTone,
  type Deal
} from '@/components/shadcn-studio/blocks/kanban-app-10/content/deal-configs'

// Util Imports
import { cn } from '@/lib/utils'

const FieldRow = ({ icon, placeholder, children }: { icon: ReactNode; placeholder: string; children?: ReactNode }) => (
  <span className='flex items-center gap-1.5'>
    <span className='text-muted-foreground/70 flex size-3.5 shrink-0 items-center justify-center'>{icon}</span>
    {children ? (
      <span className='text-foreground/75 flex items-center gap-1.5 truncate text-[0.75rem] leading-[1.35rem]'>
        {children}
      </span>
    ) : (
      <span className='text-muted-foreground/45 truncate text-[0.75rem] leading-[1.35rem]'>{placeholder}</span>
    )}
  </span>
)

interface DealCardProps extends Omit<ComponentProps<typeof KanbanItem>, 'value' | 'children'> {
  deal: Deal
  tone?: BadgeTone
  isOverlay?: boolean
  onOpen?: () => void
  onDelete?: () => void
}

export function DealCard({ deal, tone, isOverlay, onOpen, onDelete, className, ...props }: DealCardProps) {
  // Vars
  const cardBody = (
    <Card className={cn('gap-0 py-0 shadow-none', tone && ringTones[tone], isOverlay && 'rotate-1 shadow-xl')}>
      <CardContent className='flex flex-col gap-2.5 p-3'>
        <div className='flex items-start gap-2'>
          <span className={cn('flex-1 truncate text-sm font-medium', !deal.name.trim() && 'text-muted-foreground')}>
            {deal.name.trim() || 'Untitled'}
          </span>

          {!isOverlay && (onOpen || onDelete) && (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant='ghost'
                    size='icon-sm'
                    aria-label={`Actions for ${deal.name}`}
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
                lucide='DollarSignIcon'
                tabler='IconCurrencyDollar'
                hugeicons='Dollar02Icon'
                phosphor='CurrencyDollarIcon'
                remixicon='RiMoneyDollarCircleLine'
                className='size-3.5'
              />
            }
            placeholder='Amount'
          >
            {deal.amount ? <span className='tabular-nums'>{formatCompactCurrency(deal.amount)}</span> : undefined}
          </FieldRow>

          <FieldRow
            icon={
              <IconPlaceholder
                lucide='UserPlusIcon'
                tabler='IconUserPlus'
                hugeicons='UserAdd02Icon'
                phosphor='UserPlusIcon'
                remixicon='RiUserAddLine'
                className='size-3.5'
              />
            }
            placeholder='Owner'
          >
            {deal.ownerName ? (
              <>
                <Avatar className='size-4'>
                  {deal.ownerAvatar && <AvatarImage src={deal.ownerAvatar} alt={deal.ownerName} loading='lazy' />}
                  <AvatarFallback className='text-[8px]'>{deal.ownerName.slice(0, 2)}</AvatarFallback>
                </Avatar>
                <span className='truncate'>{deal.ownerName}</span>
              </>
            ) : undefined}
          </FieldRow>

          <FieldRow
            icon={
              <IconPlaceholder
                lucide='CalendarIcon'
                tabler='IconCalendar'
                hugeicons='Calendar04Icon'
                phosphor='CalendarBlankIcon'
                remixicon='RiCalendarLine'
                className='size-3.5'
              />
            }
            placeholder='Close date'
          >
            {deal.closeDate ? <span>{formatDate(deal.closeDate)}</span> : undefined}
          </FieldRow>

          <FieldRow
            icon={
              <IconPlaceholder
                lucide='BuildingIcon'
                tabler='IconBuilding'
                hugeicons='Building02Icon'
                phosphor='BuildingIcon'
                remixicon='RiBuilding4Line'
                className='size-3.5'
              />
            }
            placeholder='Company'
          >
            {deal.companyName ? (
              <>
                {deal.companyLogo && (
                  <img
                    src={`${deal.companyLogo}?width=32&format=auto`}
                    alt={deal.companyName}
                    loading='lazy'
                    className='size-4 shrink-0 object-contain'
                  />
                )}
                <span className='truncate'>{deal.companyName}</span>
              </>
            ) : undefined}
          </FieldRow>

          <FieldRow
            icon={
              <IconPlaceholder
                lucide='UserRoundIcon'
                tabler='IconUserCircle'
                hugeicons='UserCircleIcon'
                phosphor='UserCircleIcon'
                remixicon='RiUserLine'
                className='size-3.5'
              />
            }
            placeholder='Point of Contact'
          >
            {deal.contactName ? (
              <>
                <Avatar className='size-4'>
                  {deal.contactAvatar && <AvatarImage src={deal.contactAvatar} alt={deal.contactName} loading='lazy' />}
                  <AvatarFallback className='text-[8px]'>{deal.contactName.slice(0, 2)}</AvatarFallback>
                </Avatar>
                <span className='truncate'>{deal.contactName}</span>
              </>
            ) : undefined}
          </FieldRow>
        </div>
      </CardContent>
    </Card>
  )

  return (
    <KanbanItem value={deal.id} className={cn('rounded-xl', className)} {...props}>
      {isOverlay ? cardBody : <KanbanItemHandle className='block cursor-grab'>{cardBody}</KanbanItemHandle>}
    </KanbanItem>
  )
}
