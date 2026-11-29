'use client'

// React Imports
import { useState, type ReactNode } from 'react'

// Third-party Imports
import { toast } from 'sonner'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { Textarea } from '@/components/ui/textarea'
import {
  CHAT_STATUS_DOT_CLASSES,
  getInitialsFromName
} from '@/components/shadcn-studio/blocks/chat-application-01/chat-application-01'

// Type Imports
import type {
  ChatUser,
  ChatUserStatus,
  Conversation
} from '@/components/shadcn-studio/blocks/chat-application-01/chat-application-01'

// Util Imports
import { cn } from '@/lib/utils'

const STATUS_OPTIONS: ChatUserStatus[] = ['online', 'away', 'busy', 'offline']

type OwnProfileForm = {
  name: string
  avatar: string
  about: string
  email: string
  phone: string
  company: string
  country: string
  website: string
  location: string
  timezone: string
  availability: string
  status: ChatUserStatus
}

const buildOwnProfileForm = (user: ChatUser): OwnProfileForm => ({
  name: user.name,
  avatar: user.avatar ?? '',
  about: user.about ?? '',
  email: user.email ?? '',
  phone: user.phone ?? '',
  company: user.company ?? '',
  country: user.country ?? '',
  website: user.website ?? '',
  location: user.location ?? '',
  timezone: user.timezone ?? '',
  availability: user.availability ?? '',
  status: user.status
})

const DetailRow = ({ icon, label, value }: { icon: ReactNode; label: string; value: string }) => (
  <div className='flex items-center gap-2 text-sm'>
    <span className='text-muted-foreground shrink-0'>{icon}</span>
    <span className='text-muted-foreground shrink-0 text-sm'>{label}</span>
    <span className='ml-auto truncate text-sm'>{value}</span>
  </div>
)

const FieldEditor = ({
  label,
  value,
  multiline,
  onChange
}: {
  label: string
  value: string
  multiline?: boolean
  onChange: (value: string) => void
}) => (
  <div className='space-y-1.5'>
    <Label className='text-muted-foreground text-xs'>{label}</Label>
    {multiline ? (
      <Textarea
        value={value}
        onChange={event => onChange(event.target.value)}
        rows={3}
        className='resize-none text-sm'
      />
    ) : (
      <Input value={value} onChange={event => onChange(event.target.value)} className='text-sm' />
    )}
  </div>
)

const ProfileContent = ({
  user,
  onClose,
  isOwnProfile,
  contactConversation
}: {
  user: ChatUser
  onClose: () => void
  isOwnProfile: boolean
  contactConversation: Conversation | null
}) => {
  // States
  const [form, setForm] = useState<OwnProfileForm>(() => buildOwnProfileForm(user))

  const updateField = <K extends keyof OwnProfileForm>(key: K, value: OwnProfileForm[K]) => {
    setForm(current => ({ ...current, [key]: value }))
  }

  const handleSaveOwnProfile = () => {
    toast.success('Profile updated.')
  }

  // Vars
  const displayUser = isOwnProfile ? { ...user, ...form, avatar: form.avatar || user.avatar } : user

  return (
    <div className='relative h-full min-h-0 overflow-y-auto'>
      <div className='bg-background sticky top-0 z-10 flex items-start gap-3 px-4 py-4'>
        <div className='relative shrink-0'>
          <Avatar size='lg'>
            <AvatarImage src={displayUser.avatar} alt={displayUser.name} />
            <AvatarFallback>{getInitialsFromName(displayUser.name)}</AvatarFallback>
          </Avatar>
          <span
            className={cn(
              'ring-background absolute right-0 bottom-0 size-2.5 rounded-full ring-2',
              CHAT_STATUS_DOT_CLASSES[isOwnProfile ? form.status : user.status]
            )}
          />
        </div>

        <div className='min-w-0 flex-1'>
          {isOwnProfile ? (
            <>
              <Input
                value={form.name}
                onChange={event => updateField('name', event.target.value)}
                className='h-auto truncate rounded-none border-none p-0 leading-5 font-medium shadow-none ring-0 focus-visible:ring-0'
                placeholder='Name'
              />
              <p className='text-muted-foreground truncate text-xs'>Admin</p>
            </>
          ) : (
            <>
              <p className='truncate leading-5 font-medium'>{user.name}</p>
              <p className='text-muted-foreground truncate text-xs'>{user.role ?? 'Contact'}</p>
            </>
          )}
        </div>

        <Button type='button' variant='ghost' size='icon-sm' aria-label='Close profile' onClick={onClose}>
          <IconPlaceholder
            lucide='XIcon'
            tabler='IconX'
            hugeicons='Cancel01Icon'
            phosphor='XIcon'
            remixicon='RiCloseLine'
            className='size-4'
          />
        </Button>
      </div>

      <div className='flex flex-col gap-4 px-4 pb-4'>
        {!isOwnProfile && (user.email || user.phone || user.website) && (
          <div className='flex gap-2'>
            {user.email && (
              <Button size='icon-sm' variant='ghost' aria-label='Email'>
                <IconPlaceholder
                  lucide='MailIcon'
                  tabler='IconMail'
                  hugeicons='MailIcon'
                  phosphor='EnvelopeIcon'
                  remixicon='RiMailLine'
                  className='size-3.5'
                />
              </Button>
            )}
            {user.phone && (
              <Button size='icon-sm' variant='ghost' aria-label='Call'>
                <IconPlaceholder
                  lucide='PhoneIcon'
                  tabler='IconPhone'
                  hugeicons='Call02Icon'
                  phosphor='PhoneIcon'
                  remixicon='RiPhoneLine'
                  className='size-3.5'
                />
              </Button>
            )}
            {user.website && (
              <Button size='icon-sm' variant='ghost' aria-label='Website'>
                <IconPlaceholder
                  lucide='LinkIcon'
                  tabler='IconLink'
                  hugeicons='Link04Icon'
                  phosphor='LinkIcon'
                  remixicon='RiLinkM'
                  className='size-3.5'
                />
              </Button>
            )}
          </div>
        )}

        {user.about && !isOwnProfile && <p className='text-muted-foreground text-sm leading-relaxed'>{user.about}</p>}

        {isOwnProfile ? (
          <div className='space-y-3'>
            <FieldEditor label='Avatar URL' value={form.avatar} onChange={value => updateField('avatar', value)} />
            <FieldEditor label='About' value={form.about} multiline onChange={value => updateField('about', value)} />
            <FieldEditor label='Email' value={form.email} onChange={value => updateField('email', value)} />
            <FieldEditor label='Phone' value={form.phone} onChange={value => updateField('phone', value)} />
            <FieldEditor label='Company' value={form.company} onChange={value => updateField('company', value)} />
            <FieldEditor label='Country' value={form.country} onChange={value => updateField('country', value)} />
            <FieldEditor label='Website' value={form.website} onChange={value => updateField('website', value)} />
            <FieldEditor label='Location' value={form.location} onChange={value => updateField('location', value)} />
            <FieldEditor label='Timezone' value={form.timezone} onChange={value => updateField('timezone', value)} />
            <FieldEditor
              label='Availability'
              value={form.availability}
              onChange={value => updateField('availability', value)}
            />
            <Separator />
            <div className='space-y-2'>
              <p className='text-muted-foreground text-xs font-medium'>Status</p>
              <div className='grid grid-cols-2 gap-2'>
                {STATUS_OPTIONS.map(status => (
                  <button
                    key={status}
                    type='button'
                    onClick={() => updateField('status', status)}
                    className={cn(
                      'rounded-lg border px-2 py-2 text-xs font-medium capitalize transition-colors',
                      form.status === status
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-border text-muted-foreground hover:bg-muted'
                    )}
                  >
                    <span className='flex items-center justify-center gap-1.5'>
                      <span className={cn('size-2 rounded-full', CHAT_STATUS_DOT_CLASSES[status])} />
                      {status}
                    </span>
                  </button>
                ))}
              </div>
            </div>
            <Button type='button' className='w-full' onClick={handleSaveOwnProfile}>
              Save changes
            </Button>
          </div>
        ) : (
          <>
            <div className='flex flex-col gap-3'>
              {user.email && (
                <DetailRow
                  icon={
                    <IconPlaceholder
                      lucide='MailIcon'
                      tabler='IconMail'
                      hugeicons='MailIcon'
                      phosphor='EnvelopeIcon'
                      remixicon='RiMailLine'
                      className='size-4'
                    />
                  }
                  label='Email'
                  value={user.email}
                />
              )}
              {user.phone && (
                <DetailRow
                  icon={
                    <IconPlaceholder
                      lucide='PhoneIcon'
                      tabler='IconPhone'
                      hugeicons='Call02Icon'
                      phosphor='PhoneIcon'
                      remixicon='RiPhoneLine'
                      className='size-4'
                    />
                  }
                  label='Phone'
                  value={user.phone}
                />
              )}
              {user.website && (
                <DetailRow
                  icon={
                    <IconPlaceholder
                      lucide='GlobeIcon'
                      tabler='IconWorld'
                      hugeicons='GlobalIcon'
                      phosphor='GlobeIcon'
                      remixicon='RiGlobalLine'
                      className='size-4'
                    />
                  }
                  label='Website'
                  value={user.website}
                />
              )}
            </div>

            {(user.company || user.country || user.timezone) && (
              <>
                <Separator />
                <div className='flex flex-col gap-3'>
                  {user.company && (
                    <DetailRow
                      icon={
                        <IconPlaceholder
                          lucide='BuildingIcon'
                          tabler='IconBuilding'
                          hugeicons='Building02Icon'
                          phosphor='BuildingIcon'
                          remixicon='RiBuildingLine'
                          className='size-4'
                        />
                      }
                      label='Company'
                      value={user.company}
                    />
                  )}
                  {user.country && (
                    <DetailRow
                      icon={
                        <IconPlaceholder
                          lucide='GlobeIcon'
                          tabler='IconWorld'
                          hugeicons='GlobalIcon'
                          phosphor='GlobeIcon'
                          remixicon='RiGlobalLine'
                          className='size-4'
                        />
                      }
                      label='Country'
                      value={user.country}
                    />
                  )}
                  {user.timezone && (
                    <DetailRow
                      icon={
                        <IconPlaceholder
                          lucide='MonitorIcon'
                          tabler='IconDeviceDesktop'
                          hugeicons='ComputerIcon'
                          phosphor='MonitorIcon'
                          remixicon='RiComputerLine'
                          className='size-4'
                        />
                      }
                      label='Timezone'
                      value={user.timezone}
                    />
                  )}
                </div>
              </>
            )}

            {(user.location || user.availability) && (
              <>
                <Separator />
                <div className='flex flex-col gap-3'>
                  {user.location && (
                    <DetailRow
                      icon={
                        <IconPlaceholder
                          lucide='MapPinIcon'
                          tabler='IconMapPin'
                          hugeicons='Location01Icon'
                          phosphor='MapPinIcon'
                          remixicon='RiMapPinLine'
                          className='size-4'
                        />
                      }
                      label='Location'
                      value={user.location}
                    />
                  )}
                  {user.availability && (
                    <DetailRow
                      icon={
                        <IconPlaceholder
                          lucide='MonitorIcon'
                          tabler='IconDeviceDesktop'
                          hugeicons='ComputerIcon'
                          phosphor='MonitorIcon'
                          remixicon='RiComputerLine'
                          className='size-4'
                        />
                      }
                      label='Availability'
                      value={user.availability}
                    />
                  )}
                </div>
              </>
            )}

            {user.tags && user.tags.length > 0 && (
              <>
                <Separator />
                <div className='flex items-start gap-2 text-sm'>
                  <IconPlaceholder
                    lucide='TagIcon'
                    tabler='IconTag'
                    hugeicons='Tag01Icon'
                    phosphor='TagIcon'
                    remixicon='RiPriceTag3Line'
                    className='text-muted-foreground size-4 shrink-0'
                  />
                  <span className='text-muted-foreground shrink-0 text-sm'>Tags</span>
                  <div className='ml-auto flex flex-wrap justify-end gap-1'>
                    {user.tags.map(tag => (
                      <Badge key={tag} variant='outline'>
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </>
            )}

            {contactConversation && (
              <>
                <Separator />
                <div className='flex flex-col gap-2'>
                  <Button type='button' variant='outline' className='w-full justify-start'>
                    {contactConversation.isMuted ? 'Unmute notifications' : 'Mute notifications'}
                  </Button>
                  <Button type='button' variant='outline' className='w-full justify-start'>
                    {contactConversation.isPinned ? 'Unpin conversation' : 'Pin to top'}
                  </Button>
                  <Button type='button' variant='outline' className='w-full justify-start'>
                    {contactConversation.isFavourite ? 'Remove from favourites' : 'Add to favourites'}
                  </Button>
                  <Button type='button' variant='outline' className='w-full justify-start'>
                    Clear chat
                  </Button>
                  <Button type='button' variant='outline' className='w-full justify-start'>
                    Block contact
                  </Button>
                </div>
              </>
            )}

            <div className='mt-auto pt-2'>
              <Button type='button' variant='destructive' className='w-full gap-2'>
                <IconPlaceholder
                  lucide='Trash2Icon'
                  tabler='IconTrash'
                  hugeicons='Delete02Icon'
                  phosphor='TrashIcon'
                  remixicon='RiDeleteBinLine'
                  className='size-4'
                />
                Delete contact
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

const ProfileSheet = ({
  user,
  open,
  onClose,
  isOwnProfile,
  contactConversation,
  variant = 'sheet'
}: {
  user: ChatUser | null
  open: boolean
  onClose: () => void
  isOwnProfile: boolean
  contactConversation: Conversation | null
  variant?: 'sheet' | 'panel'
}) => {
  if (!user) {
    return null
  }

  if (variant === 'panel') {
    return (
      <ProfileContent
        user={user}
        onClose={onClose}
        isOwnProfile={isOwnProfile}
        contactConversation={contactConversation}
      />
    )
  }

  return (
    <Sheet open={open} onOpenChange={nextOpen => !nextOpen && onClose()}>
      <SheetContent side='right' className='w-80 p-0' showCloseButton={false}>
        <SheetTitle className='sr-only'>{isOwnProfile ? 'My profile' : `${user.name} profile`}</SheetTitle>
        <SheetDescription className='sr-only'>View profile details and manage conversation options</SheetDescription>
        <ProfileContent
          user={user}
          onClose={onClose}
          isOwnProfile={isOwnProfile}
          contactConversation={contactConversation}
        />
      </SheetContent>
    </Sheet>
  )
}

export default ProfileSheet
