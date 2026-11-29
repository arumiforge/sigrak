// Type Imports
import type {
  ProfileIconKey,
  ProfileInfoSection
} from '@/components/shadcn-studio/blocks/user-profile-application-01/user-profile-application-01'

// Component Imports
import { Card, CardContent } from '@/components/ui/card'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

type IconComponent = React.ComponentType<{ className?: string }>

const PROFILE_ICONS: Record<ProfileIconKey, IconComponent> = {
  user: ({ className }) => (
    <IconPlaceholder
      lucide='UserIcon'
      tabler='IconUser'
      hugeicons='User02Icon'
      phosphor='UserIcon'
      remixicon='RiUserLine'
      className={className}
    />
  ),
  'check-check': ({ className }) => (
    <IconPlaceholder
      lucide='CheckCheckIcon'
      tabler='IconChecks'
      hugeicons='CheckmarkCircle02Icon'
      phosphor='ChecksIcon'
      remixicon='RiCheckDoubleLine'
      className={className}
    />
  ),
  star: ({ className }) => (
    <IconPlaceholder
      lucide='StarIcon'
      tabler='IconStar'
      hugeicons='StarIcon'
      phosphor='StarIcon'
      remixicon='RiStarLine'
      className={className}
    />
  ),
  flag: ({ className }) => (
    <IconPlaceholder
      lucide='FlagIcon'
      tabler='IconFlag'
      hugeicons='FlagIcon'
      phosphor='FlagIcon'
      remixicon='RiFlagLine'
      className={className}
    />
  ),
  languages: ({ className }) => (
    <IconPlaceholder
      lucide='LanguagesIcon'
      tabler='IconLanguage'
      hugeicons='LanguageCircleIcon'
      phosphor='TranslateIcon'
      remixicon='RiTranslate2'
      className={className}
    />
  ),
  phone: ({ className }) => (
    <IconPlaceholder
      lucide='PhoneIcon'
      tabler='IconPhone'
      hugeicons='Call02Icon'
      phosphor='PhoneIcon'
      remixicon='RiPhoneLine'
      className={className}
    />
  ),
  'messages-square': ({ className }) => (
    <IconPlaceholder
      lucide='MessagesSquareIcon'
      tabler='IconMessages'
      hugeicons='MessageMultiple01Icon'
      phosphor='ChatsIcon'
      remixicon='RiDiscussLine'
      className={className}
    />
  ),
  mail: ({ className }) => (
    <IconPlaceholder
      lucide='MailIcon'
      tabler='IconMail'
      hugeicons='MailIcon'
      phosphor='EnvelopeIcon'
      remixicon='RiMailLine'
      className={className}
    />
  ),
  check: ({ className }) => (
    <IconPlaceholder
      lucide='CheckIcon'
      tabler='IconCheck'
      hugeicons='Tick02Icon'
      phosphor='CheckIcon'
      remixicon='RiCheckLine'
      className={className}
    />
  ),
  'layout-grid': ({ className }) => (
    <IconPlaceholder
      lucide='LayoutGridIcon'
      tabler='IconLayoutGrid'
      hugeicons='GridViewIcon'
      phosphor='SquaresFourIcon'
      remixicon='RiFunctionLine'
      className={className}
    />
  )
}

type AboutSectionProps = {
  infoSections: ProfileInfoSection[]
  overviewSections: ProfileInfoSection[]
}

const AboutSection = ({ infoSections, overviewSections }: AboutSectionProps) => {
  return (
    <div className='space-y-6'>
      <Card>
        <CardContent className='space-y-5'>
          {infoSections.map(section => (
            <div className='space-y-2' key={section.title}>
              <p className='text-muted-foreground text-xs font-medium uppercase'>{section.title}</p>
              <ul className='space-y-3'>
                {section.items.map(item => {
                  const Icon = item.icon ? PROFILE_ICONS[item.icon] : null

                  return (
                    <li className='flex items-center gap-2' key={item.label}>
                      {Icon ? <Icon className='size-4' /> : null}
                      <span className='text-sm font-medium'>{item.label}:</span>
                      <span className='text-sm'>{item.value}</span>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </CardContent>
      </Card>
      <Card>
        <CardContent className='space-y-5'>
          {overviewSections.map(section => (
            <div className='space-y-2' key={section.title}>
              <p className='text-muted-foreground text-xs font-medium uppercase'>{section.title}</p>
              <ul className='space-y-3'>
                {section.items.map(item => {
                  const Icon = item.icon ? PROFILE_ICONS[item.icon] : null

                  return (
                    <li className='flex items-center gap-2' key={item.label}>
                      {Icon ? <Icon className='size-4' /> : null}
                      <span className='text-sm font-medium'>{item.label}:</span>
                      <span className='text-sm'>{item.value}</span>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}

export default AboutSection
