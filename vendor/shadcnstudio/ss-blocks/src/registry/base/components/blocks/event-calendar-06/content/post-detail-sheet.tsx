// Third-party Imports
import { format } from 'date-fns'

// Type Imports
import type { Post, SocialAccount } from '@/components/shadcn-studio/blocks/event-calendar-06/event-calendar-06'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet'

// Util Imports
import { cn } from '@/lib/utils'
import {
  formatMinutesLabel,
  getEffectiveStatus,
  getPostDate,
  getStatusClasses,
  LABEL_CLASSES,
  LABELS,
  PLATFORM_LABELS,
  PlatformIcon,
  STATUS_LABELS
} from '@/components/shadcn-studio/blocks/event-calendar-06/event-calendar-06'

interface PostDetailSheetProps {
  post: Post | null
  accounts: SocialAccount[]
  anchorDate: Date
  now: Date | null
  isOpen: boolean
  onClose: () => void
  onEdit: (post: Post) => void
  onDuplicate: (post: Post) => void
  onDelete: (id: string) => void
}

const formatCount = (value: number) => Intl.NumberFormat('en', { notation: 'compact' }).format(value)

const PostDetailSheet = ({
  post,
  accounts,
  anchorDate,
  now,
  isOpen,
  onClose,
  onEdit,
  onDuplicate,
  onDelete
}: PostDetailSheetProps) => {
  if (!post) return null

  const account = accounts.find(item => item.id === post.accountId)
  const status = getEffectiveStatus(post, anchorDate, now)
  const date = getPostDate(post, anchorDate)

  const metrics = post.metrics
    ? [
        { label: 'Views', value: post.metrics.impressions },
        { label: 'Likes', value: post.metrics.likes },
        { label: 'Replies', value: post.metrics.comments },
        { label: 'Reposts', value: post.metrics.reposts }
      ]
    : []

  return (
    <Sheet open={isOpen} onOpenChange={open => !open && onClose()}>
      <SheetContent className='flex flex-col gap-0' style={{ maxWidth: 400 }}>
        <SheetHeader>
          <div className='flex items-center gap-3'>
            <Avatar size='lg'>
              <AvatarImage src={account?.avatar || undefined} alt={account?.name} />
              <AvatarFallback>{account?.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className='min-w-0'>
              <SheetTitle className='truncate'>{account?.name}</SheetTitle>
              <Badge variant='outline' className={cn('mt-1', getStatusClasses(status))}>
                {STATUS_LABELS[status]}
              </Badge>
            </div>
          </div>
          <SheetDescription className='sr-only'>Post details for {account?.name}</SheetDescription>
        </SheetHeader>

        <div className='flex flex-1 flex-col gap-4 overflow-y-auto px-4 text-sm'>
          <p className='bg-muted rounded-md p-3 leading-relaxed wrap-anywhere whitespace-pre-wrap'>{post.content}</p>

          <div className='flex items-center gap-2'>
            <IconPlaceholder
              lucide='CalendarDaysIcon'
              tabler='IconCalendarWeek'
              hugeicons='Calendar03Icon'
              phosphor='CalendarDotsIcon'
              remixicon='RiCalendar2Line'
              className='text-muted-foreground size-4 shrink-0'
            />
            <span>{format(date, 'EEEE, MMMM d, yyyy')}</span>
          </div>

          <div className='flex items-center gap-2'>
            <IconPlaceholder
              lucide='ClockIcon'
              tabler='IconClock'
              hugeicons='Clock01Icon'
              phosphor='ClockIcon'
              remixicon='RiTimeLine'
              className='text-muted-foreground size-4 shrink-0'
            />
            <span>{formatMinutesLabel(post.startMinutes)}</span>
          </div>

          <div className='flex flex-wrap items-center gap-2'>
            <IconPlaceholder
              lucide='Share2Icon'
              tabler='IconShare'
              hugeicons='Share08Icon'
              phosphor='ShareNetworkIcon'
              remixicon='RiShareLine'
              className='text-muted-foreground size-4 shrink-0'
            />
            {post.platforms.map(platform => (
              <Badge key={platform} variant='secondary' aria-label={PLATFORM_LABELS[platform]} className='size-7 p-0'>
                <PlatformIcon platform={platform} className='size-3.5' />
              </Badge>
            ))}
          </div>

          {post.label && (
            <div className='flex items-center gap-2'>
              <IconPlaceholder
                lucide='TagIcon'
                tabler='IconTag'
                hugeicons='Tag01Icon'
                phosphor='TagIcon'
                remixicon='RiPriceTag3Line'
                className='text-muted-foreground size-4 shrink-0'
              />
              <span className={cn('rounded px-1.5 py-0.5 text-xs font-medium', LABEL_CLASSES[post.label])}>
                {LABELS[post.label]}
              </span>
            </div>
          )}

          {status === 'published' && metrics.length > 0 && (
            <div className='grid grid-cols-4 gap-2 border-t pt-4'>
              {metrics.map(metric => (
                <div key={metric.label} className='flex flex-col items-center gap-0.5'>
                  <span className='text-base font-semibold tabular-nums'>{formatCount(metric.value)}</span>
                  <span className='text-muted-foreground text-xs'>{metric.label}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <SheetFooter className='flex-row sm:justify-between'>
          <Button variant='destructive' size='icon' onClick={() => onDelete(post.id)} aria-label='Delete post'>
            <IconPlaceholder
              lucide='Trash2Icon'
              tabler='IconTrash'
              hugeicons='Delete02Icon'
              phosphor='TrashIcon'
              remixicon='RiDeleteBinLine'
              className='size-4'
            />
          </Button>
          <div className='flex gap-2'>
            <Button variant='outline' onClick={() => onDuplicate(post)}>
              <IconPlaceholder
                lucide='CopyIcon'
                tabler='IconCopy'
                hugeicons='CopyIcon'
                phosphor='CopyIcon'
                remixicon='RiFileCopyLine'
              />
              <span>Duplicate</span>
            </Button>
            <Button onClick={() => onEdit(post)}>
              <IconPlaceholder
                lucide='PencilIcon'
                tabler='IconPencil'
                hugeicons='PencilEdit02Icon'
                phosphor='PencilIcon'
                remixicon='RiPencilLine'
              />
              <span>Edit</span>
            </Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

export default PostDetailSheet
