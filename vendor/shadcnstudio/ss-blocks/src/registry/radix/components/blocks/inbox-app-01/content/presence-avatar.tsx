// Component Imports
import { Avatar, AvatarBadge, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

// Type Imports
import type { PresenceStatus } from '@/components/shadcn-studio/blocks/inbox-app-01/inbox-app-01'

// Util Imports
import { presenceDotClass } from '@/components/shadcn-studio/blocks/inbox-app-01/inbox-app-01'
import { cn } from '@/lib/utils'

type PresenceAvatarProps = {
  src?: string
  alt: string
  initials: string
  status?: PresenceStatus
  size?: 'default' | 'sm' | 'lg'
  className?: string
  fallbackClassName?: string
}

const PresenceAvatar = ({
  src,
  alt,
  initials,
  status,
  size = 'default',
  className,
  fallbackClassName
}: PresenceAvatarProps) => (
  <Avatar size={size} className={className}>
    {src && <AvatarImage src={src} alt={alt} />}
    <AvatarFallback delayMs={src ? 300 : undefined} className={fallbackClassName}>
      {initials}
    </AvatarFallback>
    {status && (
      <AvatarBadge className={cn('ring-background group-data-[size=lg]/avatar:size-2.5', presenceDotClass(status))} />
    )}
  </Avatar>
)

export default PresenceAvatar
