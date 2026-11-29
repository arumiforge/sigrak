// React Imports
import { cloneElement } from 'react'
import type { ReactNode } from 'react'

// Type Imports
import type {
  MessengerAppearance,
  MessengerBackground,
  MessengerHeaderText,
  MessengerLauncherIcon,
  MessengerLauncherShape,
  MessengerLauncherSize,
  MessengerPosition,
  MessengerRadius,
  MessengerTheme
} from '@/components/shadcn-studio/blocks/messenger-customizer-application-01/messenger-customizer-application-01'

// Component Imports
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import ToggleField from '@/components/shadcn-studio/blocks/messenger-customizer-application-01/content/toggle-field'
import {
  backgroundOptions,
  headerTextOptions,
  launcherIconMap,
  launcherIconOptions,
  launcherShapeOptions,
  launcherSizeOptions,
  positionOptions,
  radiusOptions,
  themeOptions
} from '@/components/shadcn-studio/blocks/messenger-customizer-application-01/messenger-customizer-application-01'

const SelectField = ({
  id,
  label,
  help,
  value,
  options,
  onChange,
  render
}: {
  id: string
  label: string
  help?: string
  value: string
  options: { label: string; value: string }[]
  onChange: (value: string) => void
  render?: (option: { label: string; value: string }) => ReactNode
}) => (
  <div className='space-y-2'>
    <Label htmlFor={id}>{label}</Label>
    {help && <p className='text-muted-foreground text-xs'>{help}</p>}
    <Select value={value} onValueChange={next => next && onChange(next)}>
      <SelectTrigger id={id} className='w-full'>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {options.map(option => (
            <SelectItem key={option.value} value={option.value}>
              {render ? render(option) : option.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  </div>
)

type WidgetAppearanceTabProps = {
  appearance: MessengerAppearance
  onAppearanceChange: (patch: Partial<MessengerAppearance>) => void
}

const WidgetAppearanceTab = ({ appearance, onAppearanceChange }: WidgetAppearanceTabProps) => {
  return (
    <div className='flex flex-col gap-5'>
      <Card className='shadow-none'>
        <CardHeader>
          <CardTitle className='text-sm font-semibold'>Theme & branding</CardTitle>
          <p className='text-muted-foreground text-sm'>The colours and theme customers see in the Messenger.</p>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div className='space-y-2'>
            <Label htmlFor='accent-color'>Primary color</Label>
            <p className='text-muted-foreground text-xs'>Used for the header, launcher, and primary buttons.</p>
            <div className='flex items-center gap-2'>
              <Input
                id='accent-color'
                type='color'
                value={appearance.accentColor}
                onChange={event => onAppearanceChange({ accentColor: event.target.value })}
                className='h-9 w-14 shrink-0 p-1'
                aria-label='Primary color picker'
              />
              <Input
                value={appearance.accentColor}
                onChange={event => onAppearanceChange({ accentColor: event.target.value })}
                className='w-32 font-mono uppercase'
                aria-label='Primary color hex'
              />
            </div>
          </div>

          <SelectField
            id='messenger-theme'
            label='Theme'
            help='Light, dark, or match the visitor’s system preference.'
            value={appearance.theme}
            options={themeOptions}
            onChange={value => onAppearanceChange({ theme: value as MessengerTheme })}
          />

          <SelectField
            id='messenger-background'
            label='Header background'
            value={appearance.background}
            options={backgroundOptions}
            onChange={value => onAppearanceChange({ background: value as MessengerBackground })}
          />

          <SelectField
            id='messenger-header-text'
            label='Header text color'
            value={appearance.headerText}
            options={headerTextOptions}
            onChange={value => onAppearanceChange({ headerText: value as MessengerHeaderText })}
          />
        </CardContent>
      </Card>

      <Card className='shadow-none'>
        <CardHeader>
          <CardTitle className='text-sm font-semibold'>Launcher</CardTitle>
          <p className='text-muted-foreground text-sm'>The floating button that opens the Messenger.</p>
        </CardHeader>
        <CardContent className='space-y-4'>
          <SelectField
            id='launcher-icon'
            label='Icon'
            value={appearance.launcherIcon}
            options={launcherIconOptions}
            onChange={value => onAppearanceChange({ launcherIcon: value as MessengerLauncherIcon })}
            render={option => {
              const icon = launcherIconMap[option.value as MessengerLauncherIcon]

              return (
                <span className='flex items-center gap-2'>
                  {cloneElement(icon, { className: 'size-4' })}
                  {option.label}
                </span>
              )
            }}
          />

          <SelectField
            id='launcher-shape'
            label='Shape'
            value={appearance.launcherShape}
            options={launcherShapeOptions}
            onChange={value => onAppearanceChange({ launcherShape: value as MessengerLauncherShape })}
          />

          <SelectField
            id='launcher-size'
            label='Size'
            value={appearance.launcherSize}
            options={launcherSizeOptions}
            onChange={value => onAppearanceChange({ launcherSize: value as MessengerLauncherSize })}
          />

          <SelectField
            id='messenger-position'
            label='Position'
            help='Which corner of the site the Messenger sits in.'
            value={appearance.position}
            options={positionOptions}
            onChange={value => onAppearanceChange({ position: value as MessengerPosition })}
          />

          <div className='grid grid-cols-2 gap-3'>
            <div className='space-y-2'>
              <Label htmlFor='side-spacing'>Side spacing (px)</Label>
              <Input
                id='side-spacing'
                type='number'
                min={0}
                max={80}
                value={appearance.sideSpacing}
                onChange={event => onAppearanceChange({ sideSpacing: Number(event.target.value) || 0 })}
              />
            </div>
            <div className='space-y-2'>
              <Label htmlFor='bottom-spacing'>Bottom spacing (px)</Label>
              <Input
                id='bottom-spacing'
                type='number'
                min={0}
                max={80}
                value={appearance.bottomSpacing}
                onChange={event => onAppearanceChange({ bottomSpacing: Number(event.target.value) || 0 })}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className='shadow-none'>
        <CardHeader>
          <CardTitle className='text-sm font-semibold'>Home screen</CardTitle>
          <p className='text-muted-foreground text-sm'>Personal touches shown on the Messenger home.</p>
        </CardHeader>
        <CardContent>
          <ToggleField
            id='teammate-avatars'
            title='Teammate avatars'
            description='Show teammate avatars on the home screen.'
            checked={appearance.showTeammateAvatars}
            onCheckedChange={value => onAppearanceChange({ showTeammateAvatars: value })}
          />
        </CardContent>
      </Card>

      <Card className='shadow-none'>
        <CardHeader>
          <CardTitle className='text-sm font-semibold'>Window</CardTitle>
          <p className='text-muted-foreground text-sm'>The shape of the Messenger panel.</p>
        </CardHeader>
        <CardContent>
          <SelectField
            id='messenger-radius'
            label='Corner radius'
            value={appearance.cornerRadius}
            options={radiusOptions}
            onChange={value => onAppearanceChange({ cornerRadius: value as MessengerRadius })}
          />
        </CardContent>
      </Card>
    </div>
  )
}

export default WidgetAppearanceTab
