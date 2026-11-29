import { Avatar, AvatarGroup, AvatarFallback, AvatarImage } from '@/registry/radix/ui/avatar'

const avatars = [
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-3.png',
    fallback: 'OS',
    name: 'Olivia Sparks'
  },
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-6.png',
    fallback: 'HL',
    name: 'Howard Lloyd'
  },
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-5.png',
    fallback: 'HR',
    name: 'Hallie Richards'
  },
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-16.png',
    fallback: 'JW',
    name: 'Jenny Wilson'
  }
]

const AvatarGroupPopularityIndicatorDemo = () => {
  return (
    <div className='bg-background flex w-fit flex-wrap items-center justify-center rounded-full border p-1 shadow-sm'>
      <AvatarGroup className='flex -space-x-1'>
        {avatars.map((avatar, index) => (
          <Avatar key={index} size='sm'>
            <AvatarImage src={avatar.src} alt={avatar.name} />
            <AvatarFallback>{avatar.fallback}</AvatarFallback>
          </Avatar>
        ))}
      </AvatarGroup>
      <p className='text-muted-foreground px-2 text-xs'>
        Loved by <strong className='text-foreground font-medium'>10K+</strong> developers.
      </p>
    </div>
  )
}

export default AvatarGroupPopularityIndicatorDemo
