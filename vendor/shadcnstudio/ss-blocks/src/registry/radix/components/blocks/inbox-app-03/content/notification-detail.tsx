'use client'

// Component Imports
import { ScrollArea } from '@/components/ui/scroll-area'
import ActivityFeed from '@/components/shadcn-studio/blocks/inbox-app-03/content/activity-feed'
import NotificationDetailHeader from '@/components/shadcn-studio/blocks/inbox-app-03/content/detail-header'
import NotificationEmptyState from '@/components/shadcn-studio/blocks/inbox-app-03/content/empty-state'
import IssueOverview from '@/components/shadcn-studio/blocks/inbox-app-03/content/issue-overview'
import ProjectNotice from '@/components/shadcn-studio/blocks/inbox-app-03/content/project-notice'
import ReplyComposer from '@/components/shadcn-studio/blocks/inbox-app-03/content/reply-composer'

// Type Imports
import type { NotificationItem, Person } from '@/components/shadcn-studio/blocks/inbox-app-03/inbox-app-03'

// Util Imports
import { CURRENT_USER_ID } from '@/components/shadcn-studio/blocks/inbox-app-03/inbox-app-03'

type NotificationDetailProps = {
  item: NotificationItem | null
  people: Person[]
  replyingTo: { id: string; name: string } | null
  onBack: () => void
  onToggleStar: (id: string) => void
  onToggleSnooze: (id: string) => void
  onToggleArchive: (id: string) => void
  onToggleSubscription: (issueId: string, personId: string) => void
  onDelete: (id: string) => void
  onOpenProperties: () => void
  onToggleSubIssue: (issueId: string, subIssueId: string) => void
  onReply: (reply: { id: string; name: string }) => void
  onCancelReply: () => void
  onSubmitComment: (body: string, parentId?: string) => void
}

const NotificationDetail = ({
  item,
  people,
  replyingTo,
  onBack,
  onToggleStar,
  onToggleSnooze,
  onToggleArchive,
  onToggleSubscription,
  onDelete,
  onOpenProperties,
  onToggleSubIssue,
  onReply,
  onCancelReply,
  onSubmitComment
}: NotificationDetailProps) => {
  if (!item) return <NotificationEmptyState />

  const isSubscribed = item.kind === 'issue' && item.issue.subscriberIds.includes(CURRENT_USER_ID)
  const actorName = people.find(person => person.id === item.actorId)?.name ?? 'Someone'

  return (
    <div className='flex flex-1 flex-col overflow-hidden'>
      <NotificationDetailHeader
        item={item}
        isSubscribed={isSubscribed}
        onBack={onBack}
        onToggleStar={() => onToggleStar(item.id)}
        onToggleSnooze={() => onToggleSnooze(item.id)}
        onToggleArchive={() => onToggleArchive(item.id)}
        onToggleSubscription={() => item.kind === 'issue' && onToggleSubscription(item.issue.id, CURRENT_USER_ID)}
        onDelete={() => onDelete(item.id)}
        onOpenProperties={onOpenProperties}
      />

      {item.kind === 'project' ? (
        <ScrollArea className='min-h-0 flex-1 [&>[data-slot=scroll-area-viewport]>div]:block!'>
          <ProjectNotice item={item} actorName={actorName} />
        </ScrollArea>
      ) : (
        <>
          <ScrollArea className='min-h-0 flex-1 [&>[data-slot=scroll-area-viewport]>div]:block!'>
            <IssueOverview item={item} onToggleSubIssue={onToggleSubIssue} />
            <ActivityFeed
              item={item}
              people={people}
              isSubscribed={isSubscribed}
              onUnsubscribe={() => onToggleSubscription(item.issue.id, CURRENT_USER_ID)}
              onReply={(id, name) => onReply({ id, name })}
            />
          </ScrollArea>
          <ReplyComposer
            className='mx-4 mb-4 shrink-0'
            replyingTo={replyingTo?.name ?? null}
            onCancelReply={onCancelReply}
            onSubmit={body => onSubmitComment(body, replyingTo?.id)}
          />
        </>
      )}
    </div>
  )
}

export default NotificationDetail
