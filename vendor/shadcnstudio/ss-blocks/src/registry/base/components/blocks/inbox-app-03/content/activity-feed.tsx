'use client'

// Component Imports
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'

// Type Imports
import type {
  ActivityItem,
  NotificationItem,
  Person
} from '@/components/shadcn-studio/blocks/inbox-app-03/inbox-app-03'

// Util Imports
import { formatRelativeTime, getInitials } from '@/components/shadcn-studio/blocks/inbox-app-03/inbox-app-03'

type EventActivity = Extract<ActivityItem, { kind: 'event' }>
type CommentActivity = Extract<ActivityItem, { kind: 'comment' }>

const personName = (people: Person[], id: string) => people.find(person => person.id === id)?.name ?? 'Someone'
const personAvatar = (people: Person[], id: string) => people.find(person => person.id === id)?.avatar

const EventRow = ({ item, people }: { item: EventActivity; people: Person[] }) => (
  <div className='flex items-center gap-2 py-1'>
    <Avatar className='size-6 shrink-0'>
      {personAvatar(people, item.actorId) && (
        <AvatarImage src={personAvatar(people, item.actorId)} alt={personName(people, item.actorId)} />
      )}
      <AvatarFallback className='text-xs'>{getInitials(personName(people, item.actorId))}</AvatarFallback>
    </Avatar>
    <p className='text-muted-foreground text-sm'>
      <span className='text-foreground font-medium'>{personName(people, item.actorId)}</span> {item.text}{' '}
      <span className='text-xs' suppressHydrationWarning>
        · {formatRelativeTime(item.timestamp)} ago
      </span>
    </p>
  </div>
)

const CommentRow = ({
  item,
  people,
  parentId,
  onReply
}: {
  item: CommentActivity
  people: Person[]
  parentId: string
  onReply: (id: string, name: string) => void
}) => (
  <div className='flex gap-3 p-3'>
    <Avatar className='mt-0.5 size-8 shrink-0'>
      {personAvatar(people, item.authorId) && (
        <AvatarImage src={personAvatar(people, item.authorId)} alt={personName(people, item.authorId)} />
      )}
      <AvatarFallback className='text-xs'>{getInitials(personName(people, item.authorId))}</AvatarFallback>
    </Avatar>
    <div className='min-w-0 flex-1'>
      <div className='mb-1 flex items-center gap-2'>
        <span className='text-sm font-semibold'>{personName(people, item.authorId)}</span>
        <span className='text-muted-foreground text-xs' suppressHydrationWarning>
          {formatRelativeTime(item.timestamp)} ago
        </span>
      </div>
      <p className='mb-2 text-sm leading-relaxed wrap-break-word'>{item.body}</p>
      <Button
        variant='link'
        size='sm'
        className='text-primary h-auto p-0 text-xs font-medium'
        onClick={() => onReply(parentId, personName(people, item.authorId))}
      >
        Reply
      </Button>
    </div>
  </div>
)

type ActivityFeedProps = {
  item: Extract<NotificationItem, { kind: 'issue' }>
  people: Person[]
  isSubscribed: boolean
  onUnsubscribe: () => void
  onReply: (id: string, name: string) => void
}

const ActivityFeed = ({ item, people, isSubscribed, onUnsubscribe, onReply }: ActivityFeedProps) => {
  const activity = item.issue.activity

  const replyMap = activity.reduce<Record<string, CommentActivity[]>>((acc, entry) => {
    if (entry.kind === 'comment' && entry.parentId) {
      acc[entry.parentId] = [...(acc[entry.parentId] ?? []), entry]
    }

    return acc
  }, {})

  const subscribers = people.filter(person => item.issue.subscriberIds.includes(person.id))

  return (
    <div className='p-4'>
      <div className='mb-3 flex items-center justify-between'>
        <h3 className='text-sm font-semibold'>Activity</h3>
        <div className='flex items-center gap-2'>
          {isSubscribed && (
            <Button variant='ghost' className='text-muted-foreground h-auto p-0 py-1 text-xs' onClick={onUnsubscribe}>
              Unsubscribe
            </Button>
          )}
          <div className='flex -space-x-1.5'>
            {subscribers.slice(0, 4).map(subscriber => (
              <Avatar key={subscriber.id} className='border-background size-6 border-2'>
                {subscriber.avatar && <AvatarImage src={subscriber.avatar} alt={subscriber.name} />}
                <AvatarFallback className='text-xs'>{getInitials(subscriber.name)}</AvatarFallback>
              </Avatar>
            ))}
          </div>
        </div>
      </div>

      <div className='flex flex-col gap-2'>
        {activity.map(entry => {
          if (entry.kind === 'event') return <EventRow key={entry.id} item={entry} people={people} />
          if (entry.parentId) return null

          return (
            <div key={entry.id} className='overflow-hidden rounded-lg border'>
              <CommentRow item={entry} people={people} parentId={entry.id} onReply={onReply} />
              {(replyMap[entry.id] ?? []).map(reply => (
                <div key={reply.id} className='border-t'>
                  <CommentRow item={reply} people={people} parentId={entry.id} onReply={onReply} />
                </div>
              ))}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default ActivityFeed
