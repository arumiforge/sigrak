'use client'

// Third-party Imports
import { useDraggable } from '@dnd-kit/core'
import { format } from 'date-fns'

// Type Imports
import type {
  Post,
  PostStatus,
  SocialAccount
} from '@/components/shadcn-studio/blocks/event-calendar-06/event-calendar-06'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card'

// Util Imports
import { cn } from '@/lib/utils'
import {
  formatMinutesLabel,
  getStatusClasses,
  LABEL_CLASSES,
  LABELS,
  PLATFORM_LABELS,
  PlatformIcon,
  STATUS_LABELS
} from '@/components/shadcn-studio/blocks/event-calendar-06/event-calendar-06'

interface PostHoverDetailsProps {
  post: Post
  account?: SocialAccount
  status: PostStatus
  date: Date
}

const formatCount = (value: number) => Intl.NumberFormat('en', { notation: 'compact' }).format(value)

const PostHoverDetails = ({ post, account, status, date }: PostHoverDetailsProps) => {
  return (
    <div className='text-sm'>
      <div className='flex items-start justify-between gap-3 p-3 pb-2'>
        <p className='line-clamp-2 leading-snug font-semibold wrap-anywhere'>{post.content}</p>
        <Badge variant='outline' className={cn('shrink-0', getStatusClasses(status))}>
          {STATUS_LABELS[status]}
        </Badge>
      </div>

      <dl className='grid grid-cols-[5.5rem_1fr] items-center gap-x-3 gap-y-2 px-3 pb-3 text-xs'>
        <dt className='text-muted-foreground'>Account</dt>
        <dd className='flex items-center justify-end gap-1.5 justify-self-end'>
          <Avatar size='sm'>
            <AvatarImage src={account?.avatar || undefined} alt={account?.name} />
            <AvatarFallback>{account?.name.charAt(0)}</AvatarFallback>
          </Avatar>
          <span className='truncate'>{account?.name}</span>
        </dd>

        <dt className='text-muted-foreground'>Platforms</dt>
        <dd className='flex items-center justify-end gap-2 justify-self-end'>
          {post.platforms.map(platform => (
            <span key={platform} role='img' aria-label={PLATFORM_LABELS[platform]} className='flex items-center'>
              <PlatformIcon platform={platform} className='size-3.5' />
            </span>
          ))}
        </dd>

        <dt className='text-muted-foreground'>Date</dt>
        <dd className='justify-self-end'>{format(date, 'EEE, MMM d, yyyy')}</dd>

        <dt className='text-muted-foreground'>Time</dt>
        <dd className='justify-self-end'>{formatMinutesLabel(post.startMinutes)}</dd>

        <dt className='text-muted-foreground'>Label</dt>
        <dd className='justify-self-end'>
          {post.label ? (
            <span className={cn('rounded px-1.5 py-0.5 text-xs font-medium', LABEL_CLASSES[post.label])}>
              {LABELS[post.label]}
            </span>
          ) : (
            <span className='text-muted-foreground'>None</span>
          )}
        </dd>

        <dt className='text-muted-foreground'>Characters</dt>
        <dd className='justify-self-end tabular-nums'>{post.content.length}</dd>
      </dl>

      <div className='bg-muted/40 flex items-center gap-2 rounded-b-[inherit] border-t px-3 py-2 text-xs'>
        {status === 'published' && post.metrics ? (
          <>
            <Badge variant='secondary'>{formatCount(post.metrics.impressions)} views</Badge>
            <Badge variant='secondary'>{formatCount(post.metrics.likes)} likes</Badge>
            <Badge variant='secondary'>{formatCount(post.metrics.comments)} replies</Badge>
          </>
        ) : (
          <span className='text-muted-foreground'>
            {status === 'draft'
              ? 'Draft — not scheduled yet'
              : status === 'published'
                ? 'Published'
                : 'Waiting to publish'}
          </span>
        )}
      </div>
    </div>
  )
}

interface PostCardProps {
  post: Post
  account?: SocialAccount
  status: PostStatus
  date: Date
  onSelect: (post: Post) => void
}

const PostCard = ({ post, account, status, date, onSelect }: PostCardProps) => {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: post.id,
    data: { post },
    disabled: status === 'published'
  })

  if (isDragging) {
    return (
      <div
        ref={setNodeRef}
        className={cn('h-14 rounded-md border-2 border-dashed opacity-60', getStatusClasses(status))}
      />
    )
  }

  return (
    <HoverCard openDelay={350} closeDelay={80}>
      <HoverCardTrigger asChild>
        <div>
          <button
            ref={setNodeRef}
            type='button'
            onClick={() => onSelect(post)}
            className={cn(
              'focus-visible:ring-ring/50 flex w-full flex-col gap-1 overflow-hidden rounded-md border px-2 py-1.5 text-left transition-colors outline-none hover:brightness-95 focus-visible:ring-[3px] dark:hover:brightness-110',
              status === 'published' ? 'cursor-pointer' : 'cursor-grab touch-none active:cursor-grabbing',
              getStatusClasses(status)
            )}
            {...listeners}
            {...attributes}
          >
            <span className='flex flex-wrap items-center justify-between gap-x-2 gap-y-1'>
              <span className='text-muted-foreground flex shrink-0 items-center gap-1 font-mono text-[10px] whitespace-nowrap uppercase'>
                {status === 'published' && (
                  <IconPlaceholder
                    lucide='CheckIcon'
                    tabler='IconCheck'
                    hugeicons='Tick02Icon'
                    phosphor='CheckIcon'
                    remixicon='RiCheckLine'
                    className='size-3 text-green-600 dark:text-green-400'
                  />
                )}
                {formatMinutesLabel(post.startMinutes)}
              </span>
              <span className='text-muted-foreground flex shrink-0 items-center gap-1.5'>
                {post.platforms.map(platform => (
                  <PlatformIcon key={platform} platform={platform} className='size-2.5' />
                ))}
                <Avatar className='size-4'>
                  <AvatarImage src={account?.avatar || undefined} alt={account?.name} />
                  <AvatarFallback className='text-[8px]'>{account?.name.charAt(0)}</AvatarFallback>
                </Avatar>
              </span>
            </span>
            <span className='line-clamp-2 text-xs leading-snug wrap-anywhere'>{post.content}</span>
            {post.label && (
              <span
                className={cn(
                  'w-fit max-w-full truncate rounded px-1.5 py-px text-[10px] font-medium',
                  LABEL_CLASSES[post.label]
                )}
              >
                {LABELS[post.label]}
              </span>
            )}
          </button>
        </div>
      </HoverCardTrigger>
      <HoverCardContent side='right' align='start' className='w-80 p-0'>
        <PostHoverDetails post={post} account={account} status={status} date={date} />
      </HoverCardContent>
    </HoverCard>
  )
}

export default PostCard
