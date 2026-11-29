'use client'

import { useState } from 'react'

import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Field, FieldContent, FieldDescription, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'

import SettingsSection from '@/components/shadcn-studio/blocks/account-settings-12/content/settings-section'

const THEME_OPTIONS = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'Match system' }
]

const LAUNCHER_ICON_OPTIONS = [
  { value: 'chat', label: 'Chat bubble' },
  { value: 'question', label: 'Question mark' },
  { value: 'custom', label: 'Custom icon' }
]

const LAUNCHER_SHAPE_OPTIONS = [
  { value: 'round', label: 'Round' },
  { value: 'rounded-square', label: 'Rounded square' }
]

const LAUNCHER_SIZE_OPTIONS = [
  { value: 'sm', label: 'Small' },
  { value: 'md', label: 'Medium' },
  { value: 'lg', label: 'Large' }
]

const POSITION_OPTIONS = [
  { value: 'bottom-right', label: 'Bottom right' },
  { value: 'bottom-left', label: 'Bottom left' }
]

const RADIUS_OPTIONS = [
  { value: 'sm', label: 'Small' },
  { value: 'md', label: 'Medium' },
  { value: 'lg', label: 'Large' }
]

const CONVERSATION_BUTTON_OPTIONS = [
  { value: 'ask-a-question', label: 'Ask a question' },
  { value: 'chat-with-us', label: 'Chat with us' },
  { value: 'get-help', label: 'Get help' },
  { value: 'contact-support', label: 'Contact support' }
]

const Preset = () => {
  const [conversationButtonText, setConversationButtonText] = useState('ask-a-question')
  const [teamIntro, setTeamIntro] = useState('We’re here to help — ask us anything.')
  const [accentColor, setAccentColor] = useState('#0b6e6e')
  const [theme, setTheme] = useState('system')
  const [launcherIcon, setLauncherIcon] = useState('chat')
  const [launcherShape, setLauncherShape] = useState('round')
  const [launcherSize, setLauncherSize] = useState('md')
  const [position, setPosition] = useState('bottom-right')
  const [sideSpacing, setSideSpacing] = useState(20)
  const [bottomSpacing, setBottomSpacing] = useState(20)
  const [showTeammateAvatars, setShowTeammateAvatars] = useState(true)
  const [cornerRadius, setCornerRadius] = useState('lg')

  return (
    <div className='flex flex-col gap-6'>
      <SettingsSection title='Start conversation' description='The button visitors tap to begin a conversation.'>
        <div className='flex flex-col gap-2'>
          <Label htmlFor='account-settings-12-conversation-button'>Button text</Label>
          <Select
            items={CONVERSATION_BUTTON_OPTIONS}
            value={conversationButtonText}
            onValueChange={value => value && setConversationButtonText(value)}
          >
            <SelectTrigger id='account-settings-12-conversation-button' className='w-full'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {CONVERSATION_BUTTON_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      </SettingsSection>

      <SettingsSection
        title='Team introduction'
        description='A short welcome from your team, shown on the home screen.'
      >
        <div className='flex flex-col gap-2'>
          <Label htmlFor='account-settings-12-team-intro'>Introduction</Label>
          <Textarea
            id='account-settings-12-team-intro'
            value={teamIntro}
            onChange={e => setTeamIntro(e.target.value)}
            placeholder='We’re here to help — ask us anything.'
            className='max-h-25 min-h-20 resize-none'
          />
        </div>
      </SettingsSection>

      <SettingsSection title='Theme & branding' description='The colours and theme customers see in the widget.'>
        <div className='flex flex-col gap-2'>
          <Label htmlFor='account-settings-12-accent-color'>Primary color</Label>
          <p className='text-muted-foreground text-xs'>Used for the header, launcher, and primary buttons.</p>
          <div className='flex items-center gap-2'>
            <Input
              id='account-settings-12-accent-color'
              type='color'
              value={accentColor}
              onChange={e => setAccentColor(e.target.value)}
              className='h-9 w-14 shrink-0 p-1'
              aria-label='Primary color picker'
            />
            <Input
              value={accentColor}
              onChange={e => setAccentColor(e.target.value)}
              className='w-32 font-mono uppercase'
              aria-label='Primary color hex'
            />
          </div>
        </div>

        <div className='flex flex-col gap-2'>
          <Label htmlFor='account-settings-12-theme'>Theme</Label>
          <p className='text-muted-foreground text-xs'>Light, dark, or match the visitor&apos;s system preference.</p>
          <Select items={THEME_OPTIONS} value={theme} onValueChange={value => value && setTheme(value)}>
            <SelectTrigger id='account-settings-12-theme' className='w-full'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {THEME_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      </SettingsSection>

      <SettingsSection title='Launcher' description='The floating button that opens the widget.'>
        <div className='flex flex-col gap-2'>
          <Label htmlFor='account-settings-12-launcher-icon'>Icon</Label>
          <Select
            items={LAUNCHER_ICON_OPTIONS}
            value={launcherIcon}
            onValueChange={value => value && setLauncherIcon(value)}
          >
            <SelectTrigger id='account-settings-12-launcher-icon' className='w-full'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {LAUNCHER_ICON_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        <div className='flex flex-col gap-2'>
          <Label htmlFor='account-settings-12-launcher-shape'>Shape</Label>
          <Select
            items={LAUNCHER_SHAPE_OPTIONS}
            value={launcherShape}
            onValueChange={value => value && setLauncherShape(value)}
          >
            <SelectTrigger id='account-settings-12-launcher-shape' className='w-full'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {LAUNCHER_SHAPE_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        <div className='flex flex-col gap-2'>
          <Label htmlFor='account-settings-12-launcher-size'>Size</Label>
          <Select
            items={LAUNCHER_SIZE_OPTIONS}
            value={launcherSize}
            onValueChange={value => value && setLauncherSize(value)}
          >
            <SelectTrigger id='account-settings-12-launcher-size' className='w-full'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {LAUNCHER_SIZE_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        <div className='flex flex-col gap-2'>
          <Label htmlFor='account-settings-12-position'>Position</Label>
          <p className='text-muted-foreground text-xs'>Which corner of the site the widget sits in.</p>
          <Select items={POSITION_OPTIONS} value={position} onValueChange={value => value && setPosition(value)}>
            <SelectTrigger id='account-settings-12-position' className='w-full'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {POSITION_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        <div className='grid grid-cols-2 gap-3'>
          <div className='flex flex-col gap-2'>
            <Label htmlFor='account-settings-12-side-spacing'>Side spacing (px)</Label>
            <Input
              id='account-settings-12-side-spacing'
              type='number'
              min={0}
              max={80}
              value={sideSpacing}
              onChange={e => setSideSpacing(Number(e.target.value) || 0)}
            />
          </div>
          <div className='flex flex-col gap-2'>
            <Label htmlFor='account-settings-12-bottom-spacing'>Bottom spacing (px)</Label>
            <Input
              id='account-settings-12-bottom-spacing'
              type='number'
              min={0}
              max={80}
              value={bottomSpacing}
              onChange={e => setBottomSpacing(Number(e.target.value) || 0)}
            />
          </div>
        </div>
      </SettingsSection>

      <SettingsSection title='Home screen' description='Personal touches shown on the widget home.'>
        <Field orientation='horizontal' className='items-center'>
          <FieldContent>
            <FieldLabel htmlFor='account-settings-12-teammate-avatars'>Teammate avatars</FieldLabel>
            <FieldDescription>Show teammate avatars on the home screen.</FieldDescription>
          </FieldContent>
          <Switch
            id='account-settings-12-teammate-avatars'
            checked={showTeammateAvatars}
            onCheckedChange={setShowTeammateAvatars}
          />
        </Field>
      </SettingsSection>

      <SettingsSection
        title='Window'
        description='The shape of the widget panel.'
        footer={
          <Button type='button' onClick={() => toast.success('Preset saved')}>
            Save changes
          </Button>
        }
      >
        <div className='flex flex-col gap-2'>
          <Label htmlFor='account-settings-12-corner-radius'>Corner radius</Label>
          <Select items={RADIUS_OPTIONS} value={cornerRadius} onValueChange={value => value && setCornerRadius(value)}>
            <SelectTrigger id='account-settings-12-corner-radius' className='w-full'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {RADIUS_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      </SettingsSection>
    </div>
  )
}

export default Preset
