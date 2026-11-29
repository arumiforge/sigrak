// Type Imports
import type {
  MessengerContent,
  MessengerExternalLink
} from '@/components/shadcn-studio/blocks/messenger-customizer-application-01/messenger-customizer-application-01'

// Component Imports
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import ToggleField from '@/components/shadcn-studio/blocks/messenger-customizer-application-01/content/toggle-field'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import Logo from '@/assets/svg/logo'

type WidgetContentTabProps = {
  content: MessengerContent
  onContentChange: (patch: Partial<MessengerContent>) => void
  onAddLink: () => void
  onUpdateLink: (id: string, patch: Partial<Omit<MessengerExternalLink, 'id'>>) => void
  onRemoveLink: (id: string) => void
}

const WidgetContentTab = ({
  content,
  onContentChange,
  onAddLink,
  onUpdateLink,
  onRemoveLink
}: WidgetContentTabProps) => {
  return (
    <div className='flex flex-col gap-5'>
      <Card className='shadow-none'>
        <CardHeader>
          <CardTitle className='text-sm font-semibold'>Brand</CardTitle>
          <p className='text-muted-foreground text-sm'>The name and logo shown in the Messenger header.</p>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div className='space-y-2'>
            <Label htmlFor='brand-name'>Brand name</Label>
            <Input
              id='brand-name'
              value={content.brandName}
              onChange={event => onContentChange({ brandName: event.target.value })}
              placeholder='Acme Support'
            />
          </div>

          <div className='space-y-2'>
            <Label htmlFor='logo-url'>Logo</Label>
            <p className='text-muted-foreground text-xs'>Paste an image URL, or leave blank to use the default logo.</p>
            <div className='flex items-center gap-3'>
              <Avatar size='lg' className='shrink-0 overflow-hidden rounded-lg after:rounded-lg'>
                {content.logoUrl && <AvatarImage src={content.logoUrl} alt='Brand logo' />}
                <AvatarFallback>
                  <Logo className='size-full' />
                </AvatarFallback>
              </Avatar>
              <Input
                id='logo-url'
                value={content.logoUrl}
                onChange={event => onContentChange({ logoUrl: event.target.value })}
                placeholder='https://…/logo.png'
                className='flex-1'
              />
              {content.logoUrl && (
                <Button
                  variant='ghost'
                  size='icon'
                  className='shrink-0'
                  aria-label='Clear logo URL'
                  onClick={() => onContentChange({ logoUrl: '' })}
                >
                  <IconPlaceholder
                    lucide='XIcon'
                    tabler='IconX'
                    hugeicons='Cancel01Icon'
                    phosphor='XIcon'
                    remixicon='RiCloseLine'
                    className='size-4'
                  />
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className='shadow-none'>
        <CardHeader>
          <CardTitle className='text-sm font-semibold'>Spaces</CardTitle>
          <p className='text-muted-foreground text-sm'>The destinations shown in the Messenger’s bottom navigation.</p>
        </CardHeader>
        <CardContent className='space-y-4'>
          <ToggleField id='space-home' title='Home' description='The welcome screen. Always shown.' checked disabled />
          <ToggleField
            id='space-messages'
            title='Messages'
            description='An inbox for the visitor’s conversations.'
            checked={content.spaces.messages}
            onCheckedChange={value => onContentChange({ spaces: { ...content.spaces, messages: value } })}
          />
          <ToggleField
            id='space-help'
            title='Help'
            description='In-Messenger help center search.'
            checked={content.spaces.help}
            onCheckedChange={value => onContentChange({ spaces: { ...content.spaces, help: value } })}
          />
        </CardContent>
      </Card>

      <Card className='shadow-none'>
        <CardHeader>
          <CardTitle className='text-sm font-semibold'>Welcome message</CardTitle>
          <p className='text-muted-foreground text-sm'>Greet customers when they open the Messenger.</p>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div className='space-y-2'>
            <Label htmlFor='greeting'>Greeting</Label>
            <Input
              id='greeting'
              value={content.greetingHeadline}
              onChange={event => onContentChange({ greetingHeadline: event.target.value })}
              placeholder='Hi there! 👋'
            />
          </div>
          <div className='space-y-2'>
            <Label htmlFor='introduction'>Introduction</Label>
            <Input
              id='introduction'
              value={content.greetingSubtitle}
              onChange={event => onContentChange({ greetingSubtitle: event.target.value })}
              placeholder='How can we help you?'
            />
          </div>
          <p className='text-muted-foreground text-xs'>The live preview always shows the default welcome message.</p>
        </CardContent>
      </Card>

      <Card className='shadow-none'>
        <CardHeader>
          <CardTitle className='text-sm font-semibold'>Customize Home</CardTitle>
          <p className='text-muted-foreground text-sm'>The apps and links shown on the Messenger home.</p>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div className='space-y-2'>
            <Label htmlFor='reply-time'>Reply-time expectation</Label>
            <Input
              id='reply-time'
              value={content.replyTimeText}
              onChange={event => onContentChange({ replyTimeText: event.target.value })}
              placeholder='Typically replies in a few minutes'
            />
          </div>

          <ToggleField
            id='kb-search'
            title='Help search'
            description='Show a “Search for help” box on the home screen.'
            checked={content.showKbSearch}
            onCheckedChange={value => onContentChange({ showKbSearch: value })}
          />

          <div className='space-y-3'>
            <div className='space-y-0.5'>
              <p className='text-sm font-medium'>External links</p>
              <p className='text-muted-foreground text-sm'>Showcase additional links to your visitors.</p>
            </div>

            {content.externalLinks.length > 0 && (
              <div className='space-y-2'>
                {content.externalLinks.map(link => (
                  <div key={link.id} className='flex items-start gap-2'>
                    <IconPlaceholder
                      lucide='LinkIcon'
                      tabler='IconLink'
                      hugeicons='Link01Icon'
                      phosphor='LinkIcon'
                      remixicon='RiLinksLine'
                      className='text-muted-foreground mt-2.5 size-4 shrink-0 max-sm:hidden'
                    />
                    <div className='flex flex-1 flex-col gap-2 sm:flex-row sm:items-center'>
                      <Input
                        value={link.label}
                        onChange={event => onUpdateLink(link.id, { label: event.target.value })}
                        placeholder='Label'
                        className='sm:flex-1'
                        aria-label='Link label'
                      />
                      <Input
                        value={link.url}
                        onChange={event => onUpdateLink(link.id, { url: event.target.value })}
                        placeholder='https://…'
                        className='sm:flex-1'
                        aria-label='Link URL'
                      />
                    </div>
                    <Button
                      variant='ghost'
                      size='icon'
                      className='shrink-0'
                      aria-label={`Remove ${link.label || 'link'}`}
                      onClick={() => onRemoveLink(link.id)}
                    >
                      <IconPlaceholder
                        lucide='Trash2Icon'
                        tabler='IconTrash'
                        hugeicons='Delete02Icon'
                        phosphor='TrashIcon'
                        remixicon='RiDeleteBinLine'
                        className='text-muted-foreground size-4'
                      />
                    </Button>
                  </div>
                ))}
              </div>
            )}

            <Button variant='secondary' size='sm' className='gap-2' onClick={onAddLink}>
              <IconPlaceholder
                lucide='PlusIcon'
                tabler='IconPlus'
                hugeicons='PlusSignIcon'
                phosphor='PlusIcon'
                remixicon='RiAddLine'
                className='size-4'
              />
              Add link
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className='shadow-none'>
        <CardHeader>
          <CardTitle className='text-sm font-semibold'>Launcher & behaviour</CardTitle>
          <p className='text-muted-foreground text-sm'>How the Messenger appears and starts conversations.</p>
        </CardHeader>
        <CardContent className='space-y-4'>
          <ToggleField
            id='show-launcher'
            title='Show the launcher'
            description='Display the floating launcher on your site.'
            checked={content.showLauncher}
            onCheckedChange={value => onContentChange({ showLauncher: value })}
          />
          <ToggleField
            id='require-email'
            title='Require email'
            description='Ask visitors for their email before chatting.'
            checked={content.requireEmail}
            onCheckedChange={value => onContentChange({ requireEmail: value })}
          />
          <ToggleField
            id='powered-by'
            title='Show “Powered by”'
            description='Display the platform badge in the footer.'
            checked={content.showPoweredBy}
            onCheckedChange={value => onContentChange({ showPoweredBy: value })}
          />
        </CardContent>
      </Card>
    </div>
  )
}

export default WidgetContentTab
