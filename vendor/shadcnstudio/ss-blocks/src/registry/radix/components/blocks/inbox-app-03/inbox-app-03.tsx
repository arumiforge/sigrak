'use client'

// React Imports
import { useEffect, useMemo, useRef, useState } from 'react'

// Component Imports
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import NotificationDetail from '@/components/shadcn-studio/blocks/inbox-app-03/content/notification-detail'
import NotificationListPanel from '@/components/shadcn-studio/blocks/inbox-app-03/content/notification-list'
import NotificationProperties from '@/components/shadcn-studio/blocks/inbox-app-03/content/notification-properties'

// Util Imports
import { cn } from '@/lib/utils'

export type IssueStatus = 'backlog' | 'todo' | 'in-progress' | 'in-review' | 'done' | 'cancelled'

export type IssuePriority = 'urgent' | 'high' | 'medium' | 'low' | 'none'

export type ProjectStatus = 'backlog' | 'in-progress' | 'paused' | 'completed' | 'cancelled'

export type NotificationTab = 'all' | 'unread' | 'teams' | 'starred'

export type NotificationOrdering = 'newest' | 'oldest' | 'priority'

export type DisplayProperty = 'id' | 'status'

export type Person = {
  id: string
  name: string
  avatar?: string
}

export type Team = {
  id: string
  name: string
}

export type SubIssue = {
  id: string
  identifier: string
  title: string
  status: IssueStatus
}

export type ActivityEvent = {
  kind: 'event'
  id: string
  actorId: string
  text: string
  timestamp: string
}

export type ActivityComment = {
  kind: 'comment'
  id: string
  authorId: string
  body: string
  timestamp: string
  parentId?: string
}

export type ActivityItem = ActivityEvent | ActivityComment

export type IssueRecord = {
  id: string
  identifier: string
  title: string
  description: string
  status: IssueStatus
  priority: IssuePriority
  teamId: string
  projectName: string | null
  labels: string[]
  subIssues: SubIssue[]
  activity: ActivityItem[]
  subscriberIds: string[]
}

export type ProjectRef = {
  id: string
  slug: string
  name: string
  summary: string
  status: ProjectStatus
  teamId: string
}

type NotificationBase = {
  id: string
  actorId: string | null
  triggerText: string
  read: boolean
  starred: boolean
  snoozed: boolean
  archived: boolean
  createdAt: string
}

export type NotificationItem =
  | (NotificationBase & { kind: 'issue'; issue: IssueRecord })
  | (NotificationBase & { kind: 'project'; project: ProjectRef })

export const CURRENT_USER_ID = 'you'

export const issueStatusLabel: Record<IssueStatus, string> = {
  backlog: 'Backlog',
  todo: 'Todo',
  'in-progress': 'In Progress',
  'in-review': 'In Review',
  done: 'Done',
  cancelled: 'Cancelled'
}

export const issueStatusColorClass: Record<IssueStatus, string> = {
  backlog: 'text-muted-foreground *:bg-muted-foreground',
  todo: 'text-muted-foreground *:bg-muted-foreground',
  'in-progress': 'text-amber-600 dark:text-amber-400 *:bg-amber-600 dark:*:bg-amber-400',
  'in-review': 'text-sky-600 dark:text-sky-400 *:bg-sky-600 dark:*:bg-sky-400',
  done: 'text-green-600 dark:text-green-400 *:bg-green-600 dark:*:bg-green-400',
  cancelled: 'text-muted-foreground/70 *:bg-muted-foreground/70'
}

export const issuePriorityLabel: Record<IssuePriority, string> = {
  urgent: 'Urgent',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
  none: 'No priority'
}

export const priorityRank: Record<IssuePriority, number> = {
  urgent: 0,
  high: 1,
  medium: 2,
  low: 3,
  none: 4
}

export const projectStatusLabel: Record<ProjectStatus, string> = {
  backlog: 'Backlog',
  'in-progress': 'In Progress',
  paused: 'Paused',
  completed: 'Completed',
  cancelled: 'Cancelled'
}

export const projectStatusColorClass: Record<ProjectStatus, string> = {
  backlog: 'text-muted-foreground',
  'in-progress': 'text-amber-500',
  paused: 'text-muted-foreground',
  completed: 'text-green-500',
  cancelled: 'text-muted-foreground/70'
}

export const getInitials = (name: string) =>
  name
    .split(' ')
    .map(part => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

export const formatRelativeTime = (iso: string): string => {
  const diffMinutes = Math.round((Date.now() - new Date(iso).getTime()) / 60_000)

  if (diffMinutes < 1) return 'just now'
  if (diffMinutes < 60) return `${diffMinutes} minute${diffMinutes === 1 ? '' : 's'}`

  const hours = Math.round(diffMinutes / 60)

  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'}`

  const days = Math.round(hours / 24)

  if (days < 30) return `${days} day${days === 1 ? '' : 's'}`

  const months = Math.round(days / 30)

  if (months < 12) return `${months} month${months === 1 ? '' : 's'}`

  const years = Math.round(months / 12)

  return `${years} year${years === 1 ? '' : 's'}`
}

const useMediaQuery = (query: string) => {
  const [matches, setMatches] = useState(false)

  useEffect(() => {
    const mql = window.matchMedia(query)
    const onChange = () => setMatches(mql.matches)

    onChange()
    mql.addEventListener('change', onChange)

    return () => mql.removeEventListener('change', onChange)
  }, [query])

  return matches
}

const matchesTab = (item: NotificationItem, tab: NotificationTab) => {
  switch (tab) {
    case 'unread':
      return !item.read
    case 'starred':
      return item.starred
    default:
      return true
  }
}

const sortItems = (list: NotificationItem[], ordering: NotificationOrdering) => {
  const sorted = [...list]

  switch (ordering) {
    case 'oldest':
      return sorted.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
    case 'priority':
      return sorted.sort((a, b) => {
        const rankOf = (item: NotificationItem) =>
          item.kind === 'issue' ? priorityRank[item.issue.priority] : priorityRank.none

        return rankOf(a) - rankOf(b)
      })
    case 'newest':
    default:
      return sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }
}

const teamIdOf = (item: NotificationItem) => (item.kind === 'issue' ? item.issue.teamId : item.project.teamId)

export interface Inbox03Props {
  notifications: NotificationItem[]
  people: Person[]
  teams: Team[]
  knownLabels: string[]
  className?: string
}

const Inbox03 = ({ notifications: initialNotifications, people, teams, knownLabels, className }: Inbox03Props) => {
  const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [tab, setTab] = useState<NotificationTab>('all')
  const [ordering, setOrdering] = useState<NotificationOrdering>('newest')
  const [showRead, setShowRead] = useState(true)
  const [displayProperties, setDisplayProperties] = useState<DisplayProperty[]>(['id', 'status'])
  const [mobileView, setMobileView] = useState<'list' | 'detail'>('list')
  const [showProperties, setShowProperties] = useState(false)
  const [replyingTo, setReplyingTo] = useState<{ id: string; name: string } | null>(null)

  const isWide = useMediaQuery('(min-width: 1280px)')

  const commentCounterRef = useRef(0)

  const activeItem = notifications.find(item => item.id === activeId) ?? null

  const visibleItems = useMemo(
    () => notifications.filter(item => (showRead || !item.read) && !item.archived),
    [notifications, showRead]
  )

  const filteredItems = useMemo(
    () =>
      sortItems(
        visibleItems.filter(item => matchesTab(item, tab)),
        ordering
      ),
    [visibleItems, tab, ordering]
  )

  const groupedByTeam = useMemo(() => {
    const groups: Record<string, NotificationItem[]> = {}

    filteredItems.forEach(item => {
      const teamName = teams.find(team => team.id === teamIdOf(item))?.name ?? teamIdOf(item)

      groups[teamName] = [...(groups[teamName] ?? []), item]
    })

    return groups
  }, [filteredItems, teams])

  const totalCount = visibleItems.length
  const unreadCount = visibleItems.filter(item => !item.read).length
  const starredCount = visibleItems.filter(item => item.starred).length
  const teamsCount = useMemo(() => new Set(visibleItems.map(teamIdOf)).size, [visibleItems])

  const updateItem = (id: string, updater: (item: NotificationItem) => NotificationItem) => {
    setNotifications(current => current.map(item => (item.id === id ? updater(item) : item)))
  }

  const updateIssue = (issueId: string, updater: (issue: IssueRecord) => IssueRecord) => {
    setNotifications(current =>
      current.map(item =>
        item.kind === 'issue' && item.issue.id === issueId ? { ...item, issue: updater(item.issue) } : item
      )
    )
  }

  const handleSelect = (id: string) => {
    setActiveId(id)
    updateItem(id, item => ({ ...item, read: true }))
    setMobileView('detail')
  }

  const handleBack = () => setMobileView('list')

  const handleToggleRead = (id: string) => updateItem(id, item => ({ ...item, read: !item.read }))
  const handleToggleStar = (id: string) => updateItem(id, item => ({ ...item, starred: !item.starred }))
  const handleToggleSnooze = (id: string) => updateItem(id, item => ({ ...item, snoozed: !item.snoozed }))
  const handleToggleArchive = (id: string) => updateItem(id, item => ({ ...item, archived: !item.archived }))

  const handleDelete = (id: string) => {
    setNotifications(current => current.filter(item => item.id !== id))
    setActiveId(current => (current === id ? null : current))
    setMobileView(current => (activeId === id ? 'list' : current))
  }

  const handleMarkAllAsRead = () => setNotifications(current => current.map(item => ({ ...item, read: true })))

  const handleArchiveAllRead = () =>
    setNotifications(current => current.map(item => (item.read ? { ...item, archived: true } : item)))

  const handleDeleteAllRead = () => {
    setNotifications(current => current.filter(item => !item.read))
    setActiveId(current => {
      const active = notifications.find(item => item.id === current)

      if (active && active.read) {
        setMobileView('list')

        return null
      }

      return current
    })
  }

  const handleToggleSubscription = (issueId: string, personId: string) =>
    updateIssue(issueId, issue => ({
      ...issue,
      subscriberIds: issue.subscriberIds.includes(personId)
        ? issue.subscriberIds.filter(id => id !== personId)
        : [...issue.subscriberIds, personId]
    }))

  const handleToggleSubIssue = (issueId: string, subIssueId: string) =>
    updateIssue(issueId, issue => ({
      ...issue,
      subIssues: issue.subIssues.map(sub =>
        sub.id === subIssueId ? { ...sub, status: sub.status === 'done' ? 'todo' : 'done' } : sub
      )
    }))

  const handleUpdateStatus = (issueId: string, status: IssueStatus) =>
    updateIssue(issueId, issue => ({ ...issue, status }))

  const handleUpdatePriority = (issueId: string, priority: IssuePriority) =>
    updateIssue(issueId, issue => ({ ...issue, priority }))

  const handleAddLabel = (issueId: string, label: string) =>
    updateIssue(issueId, issue =>
      issue.labels.includes(label) ? issue : { ...issue, labels: [...issue.labels, label] }
    )

  const handleRemoveLabel = (issueId: string, label: string) =>
    updateIssue(issueId, issue => ({ ...issue, labels: issue.labels.filter(existing => existing !== label) }))

  const handleAddComment = (body: string, parentId?: string) => {
    if (!activeItem || activeItem.kind !== 'issue' || !body.trim()) return

    commentCounterRef.current += 1

    const comment: ActivityComment = {
      kind: 'comment',
      id: `local-comment-${activeItem.issue.id}-${commentCounterRef.current}`,
      authorId: CURRENT_USER_ID,
      body: body.trim(),
      timestamp: new Date().toISOString(),
      parentId
    }

    updateIssue(activeItem.issue.id, issue => ({ ...issue, activity: [...issue.activity, comment] }))
    setReplyingTo(null)
  }

  const propertiesVisible = showProperties && activeItem?.kind === 'issue'

  return (
    <section className={cn('p-3', className)}>
      <div className='h-[calc(100dvh-2rem)] min-h-200'>
        <div className='bg-card flex h-full w-full overflow-hidden rounded-lg border'>
          <div
            className={cn(
              'flex min-h-0 w-full flex-col md:w-96 md:shrink-0 md:border-r',
              mobileView === 'detail' && 'max-md:hidden'
            )}
          >
            <NotificationListPanel
              tab={tab}
              items={filteredItems}
              groupedByTeam={groupedByTeam}
              activeId={activeId}
              people={people}
              displayProperties={displayProperties}
              ordering={ordering}
              showRead={showRead}
              totalCount={totalCount}
              unreadCount={unreadCount}
              starredCount={starredCount}
              teamsCount={teamsCount}
              onTabChange={setTab}
              onSelect={handleSelect}
              onToggleRead={handleToggleRead}
              onToggleStar={handleToggleStar}
              onToggleSnooze={handleToggleSnooze}
              onToggleArchive={handleToggleArchive}
              onDelete={handleDelete}
              onMarkAllAsRead={handleMarkAllAsRead}
              onArchiveAllRead={handleArchiveAllRead}
              onDeleteAllRead={handleDeleteAllRead}
              onSetOrdering={setOrdering}
              onToggleShowRead={() => setShowRead(prev => !prev)}
              onToggleDisplayProperty={property =>
                setDisplayProperties(current =>
                  current.includes(property) ? current.filter(p => p !== property) : [...current, property]
                )
              }
            />
          </div>

          <div className={cn('flex min-h-0 min-w-0 flex-1 flex-col', mobileView === 'list' && 'max-md:hidden')}>
            <NotificationDetail
              item={activeItem}
              people={people}
              replyingTo={replyingTo}
              onBack={handleBack}
              onToggleStar={handleToggleStar}
              onToggleSnooze={handleToggleSnooze}
              onToggleArchive={handleToggleArchive}
              onToggleSubscription={handleToggleSubscription}
              onDelete={handleDelete}
              onOpenProperties={() => setShowProperties(prev => !prev)}
              onToggleSubIssue={handleToggleSubIssue}
              onReply={setReplyingTo}
              onCancelReply={() => setReplyingTo(null)}
              onSubmitComment={handleAddComment}
            />
          </div>

          <div
            className={cn(
              'hidden min-h-0 shrink-0 overflow-hidden border-l transition-[width] duration-300 ease-out xl:block',
              propertiesVisible ? 'xl:w-72' : 'xl:w-0'
            )}
          >
            {activeItem?.kind === 'issue' && (
              <NotificationProperties
                issue={activeItem.issue}
                knownLabels={knownLabels}
                onClose={() => setShowProperties(false)}
                onUpdateStatus={status => handleUpdateStatus(activeItem.issue.id, status)}
                onUpdatePriority={priority => handleUpdatePriority(activeItem.issue.id, priority)}
                onAddLabel={label => handleAddLabel(activeItem.issue.id, label)}
                onRemoveLabel={label => handleRemoveLabel(activeItem.issue.id, label)}
              />
            )}
          </div>
        </div>
      </div>

      {!isWide && (
        <Sheet open={Boolean(propertiesVisible)} onOpenChange={setShowProperties}>
          <SheetContent side='right' className='w-72 p-0' showCloseButton={false}>
            <SheetTitle className='sr-only'>Notification properties</SheetTitle>
            <SheetDescription className='sr-only'>
              View and manage status, priority, labels and subscribers.
            </SheetDescription>
            {activeItem?.kind === 'issue' && (
              <NotificationProperties
                issue={activeItem.issue}
                knownLabels={knownLabels}
                onClose={() => setShowProperties(false)}
                onUpdateStatus={status => handleUpdateStatus(activeItem.issue.id, status)}
                onUpdatePriority={priority => handleUpdatePriority(activeItem.issue.id, priority)}
                onAddLabel={label => handleAddLabel(activeItem.issue.id, label)}
                onRemoveLabel={label => handleRemoveLabel(activeItem.issue.id, label)}
              />
            )}
          </SheetContent>
        </Sheet>
      )}
    </section>
  )
}

export default Inbox03
