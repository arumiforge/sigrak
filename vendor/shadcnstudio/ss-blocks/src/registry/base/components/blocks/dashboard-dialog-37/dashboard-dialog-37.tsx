/* eslint-disable jsx-a11y/role-supports-aria-props */

'use client'

// React Imports
import { useEffect, useState, type CSSProperties, type KeyboardEvent, type ReactElement, type ReactNode } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Kbd, KbdGroup } from '@/components/ui/kbd'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

// Util Imports
import { cn } from '@/lib/utils'

type TabId = 'theme' | 'layout' | 'language' | 'accessibility' | 'shortcuts'
type ThemeMode = 'light' | 'dark' | 'system'
type AccentId = 'indigo' | 'emerald' | 'rose' | 'amber' | 'sky' | 'violet'
type RadiusId = 'sharp' | 'soft' | 'round' | 'pill'
type FontId = 'sans' | 'georgia' | 'mono'
type CardStyle = 'bordered' | 'elevated' | 'flat'
type Density = 'compact' | 'comfortable' | 'spacious'
type SidebarMode = 'expanded' | 'collapsed'
type SidebarPosition = 'left' | 'right'
type ContentWidth = 'full' | 'centered'
type DateFormat = 'MM/DD/YYYY' | 'DD/MM/YYYY' | 'YYYY-MM-DD'
type TimeFormat = '12h' | '24h'
type NumberStyle = 'auto' | 'en-US' | 'de-DE' | 'fr-FR' | 'en-IN'
type WeekStart = 'sunday' | 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday'
type LineSpacing = 'tight' | 'normal' | 'relaxed'

type Settings = {
  theme: ThemeMode
  accent: AccentId
  font: FontId
  radius: RadiusId
  cardStyle: CardStyle
  density: Density
  sidebar: SidebarMode
  sidebarPosition: SidebarPosition
  contentWidth: ContentWidth
  workspaceName: string
  breadcrumbs: boolean
  language: string
  dateFormat: DateFormat
  timeFormat: TimeFormat
  numberFormat: NumberStyle
  weekStart: WeekStart
  reduceMotion: boolean
  highContrast: boolean
  underlineLinks: boolean
  fontSize: number
  lineSpacing: LineSpacing
  shortcutsEnabled: boolean
  shortcuts: Record<string, string[]>
}

type Option<T extends string> = {
  value: T
  label: string
  icon?: ReactNode
}

const TABS: { id: TabId; label: string; icon: ReactNode }[] = [
  {
    id: 'theme',
    label: 'Theme',
    icon: (
      <IconPlaceholder
        lucide='PaletteIcon'
        tabler='IconPalette'
        hugeicons='PaintBoardIcon'
        phosphor='PaletteIcon'
        remixicon='RiPaletteLine'
        className='size-4'
      />
    )
  },
  {
    id: 'layout',
    label: 'Layout',
    icon: (
      <IconPlaceholder
        lucide='LayoutDashboardIcon'
        tabler='IconLayoutDashboard'
        hugeicons='DashboardSquare02Icon'
        phosphor='SquaresFourIcon'
        remixicon='RiLayoutGridLine'
        className='size-4'
      />
    )
  },
  {
    id: 'language',
    label: 'Language',
    icon: (
      <IconPlaceholder
        lucide='LanguagesIcon'
        tabler='IconLanguage'
        hugeicons='LanguageCircleIcon'
        phosphor='TranslateIcon'
        remixicon='RiTranslate2'
        className='size-4'
      />
    )
  },
  {
    id: 'accessibility',
    label: 'Accessibility',
    icon: (
      <IconPlaceholder
        lucide='EyeIcon'
        tabler='IconEye'
        hugeicons='ScanEyeIcon'
        phosphor='PersonArmsSpreadIcon'
        remixicon='RiEyeLine'
        className='size-4'
      />
    )
  },
  {
    id: 'shortcuts',
    label: 'Shortcuts',
    icon: (
      <IconPlaceholder
        lucide='CommandIcon'
        tabler='IconCommand'
        hugeicons='CommandIcon'
        phosphor='CommandIcon'
        remixicon='RiCommandLine'
        className='size-4'
      />
    )
  }
]

const TAB_COPY: Record<TabId, { title: string; description: string }> = {
  theme: { title: 'Theme', description: 'Choose how the workspace looks. Changes preview instantly.' },
  layout: { title: 'Layout', description: 'Control how pages and navigation are arranged.' },
  language: { title: 'Language & region', description: 'Set the language, date and time formats you prefer.' },
  accessibility: { title: 'Accessibility', description: 'Make the interface easier to read and use.' },
  shortcuts: { title: 'Keyboard shortcuts', description: 'Review and rebind the shortcuts you use every day.' }
}

const ACCENTS: {
  id: AccentId
  label: string
  swatch: string
  ring: string
  light: string
  dark: string
  system: string
}[] = [
  {
    id: 'indigo',
    label: 'Indigo',
    swatch: 'bg-indigo-600 dark:bg-indigo-400',
    ring: 'ring-indigo-600 dark:ring-indigo-400',
    light: '[--primary:var(--color-indigo-600)]',
    dark: '[--primary:var(--color-indigo-400)]!',
    system: '[--primary:var(--color-indigo-600)] dark:[--primary:var(--color-indigo-400)]'
  },
  {
    id: 'emerald',
    label: 'Emerald',
    swatch: 'bg-emerald-600 dark:bg-emerald-400',
    ring: 'ring-emerald-600 dark:ring-emerald-400',
    light: '[--primary:var(--color-emerald-600)]',
    dark: '[--primary:var(--color-emerald-400)]!',
    system: '[--primary:var(--color-emerald-600)] dark:[--primary:var(--color-emerald-400)]'
  },
  {
    id: 'rose',
    label: 'Rose',
    swatch: 'bg-rose-600 dark:bg-rose-400',
    ring: 'ring-rose-600 dark:ring-rose-400',
    light: '[--primary:var(--color-rose-600)]',
    dark: '[--primary:var(--color-rose-400)]!',
    system: '[--primary:var(--color-rose-600)] dark:[--primary:var(--color-rose-400)]'
  },
  {
    id: 'amber',
    label: 'Amber',
    swatch: 'bg-amber-600 dark:bg-amber-400',
    ring: 'ring-amber-600 dark:ring-amber-400',
    light: '[--primary:var(--color-amber-600)]',
    dark: '[--primary:var(--color-amber-400)]!',
    system: '[--primary:var(--color-amber-600)] dark:[--primary:var(--color-amber-400)]'
  },
  {
    id: 'sky',
    label: 'Sky',
    swatch: 'bg-sky-600 dark:bg-sky-400',
    ring: 'ring-sky-600 dark:ring-sky-400',
    light: '[--primary:var(--color-sky-600)]',
    dark: '[--primary:var(--color-sky-400)]!',
    system: '[--primary:var(--color-sky-600)] dark:[--primary:var(--color-sky-400)]'
  },
  {
    id: 'violet',
    label: 'Violet',
    swatch: 'bg-violet-600 dark:bg-violet-400',
    ring: 'ring-violet-600 dark:ring-violet-400',
    light: '[--primary:var(--color-violet-600)]',
    dark: '[--primary:var(--color-violet-400)]!',
    system: '[--primary:var(--color-violet-600)] dark:[--primary:var(--color-violet-400)]'
  }
]

const RADII: Option<RadiusId>[] = [
  { value: 'sharp', label: 'Sharp' },
  { value: 'soft', label: 'Soft' },
  { value: 'round', label: 'Round' },
  { value: 'pill', label: 'Pill' }
]

const RADIUS_VALUES: Record<RadiusId, string> = {
  sharp: '0rem',
  soft: '0.5rem',
  round: '0.875rem',
  pill: '2rem'
}

const FONT_OPTIONS: Option<FontId>[] = [
  { value: 'sans', label: 'Sans' },
  { value: 'georgia', label: 'Georgia' },
  { value: 'mono', label: 'Mono' }
]

const FONT_FAMILIES: Record<FontId, string> = {
  sans: 'var(--font-sans, ui-sans-serif), system-ui, sans-serif',
  georgia: "Georgia, 'Times New Roman', Times, serif",
  mono: 'var(--font-mono, ui-monospace), SFMono-Regular, Menlo, monospace'
}

const CARD_STYLE_OPTIONS: Option<CardStyle>[] = [
  { value: 'bordered', label: 'Bordered' },
  { value: 'elevated', label: 'Elevated' },
  { value: 'flat', label: 'Flat' }
]

const CARD_STYLE_CLASSES: Record<CardStyle, string> = {
  bordered: 'bg-card border',
  elevated: 'bg-card border border-transparent shadow-md',
  flat: 'bg-muted/50 border border-transparent'
}

const MODE_CLASSES: Record<ThemeMode, string> = {
  light:
    '[--background:var(--color-white)] [--foreground:var(--color-black)] [--card:var(--color-white)] [--card-foreground:var(--color-black)] [--muted:color-mix(in_oklab,var(--color-black)_5%,var(--color-white))] [--muted-foreground:var(--color-neutral-600)] [--border:color-mix(in_oklab,var(--color-black)_10%,var(--color-white))] [--primary-foreground:var(--color-white)]',
  dark: 'dark [--primary-foreground:var(--color-black)]!',
  system: '[--primary-foreground:var(--color-white)] dark:[--primary-foreground:var(--color-black)]'
}

const THEME_OPTIONS: Option<ThemeMode>[] = [
  {
    value: 'light',
    label: 'Light',
    icon: (
      <IconPlaceholder
        lucide='SunIcon'
        tabler='IconSun'
        hugeicons='Sun01Icon'
        phosphor='SunIcon'
        remixicon='RiSunLine'
        className='size-3.5'
      />
    )
  },
  {
    value: 'dark',
    label: 'Dark',
    icon: (
      <IconPlaceholder
        lucide='MoonIcon'
        tabler='IconMoon'
        hugeicons='Moon02Icon'
        phosphor='MoonIcon'
        remixicon='RiMoonLine'
        className='size-3.5'
      />
    )
  },
  {
    value: 'system',
    label: 'System',
    icon: (
      <IconPlaceholder
        lucide='MonitorIcon'
        tabler='IconDeviceDesktop'
        hugeicons='ComputerIcon'
        phosphor='MonitorIcon'
        remixicon='RiComputerLine'
        className='size-3.5'
      />
    )
  }
]

const DENSITY_OPTIONS: Option<Density>[] = [
  { value: 'compact', label: 'Compact' },
  { value: 'comfortable', label: 'Comfortable' },
  { value: 'spacious', label: 'Spacious' }
]

const SIDEBAR_OPTIONS: Option<SidebarMode>[] = [
  { value: 'expanded', label: 'Expanded' },
  { value: 'collapsed', label: 'Collapsed' }
]

const SIDEBAR_POSITION_OPTIONS: Option<SidebarPosition>[] = [
  { value: 'left', label: 'Left' },
  { value: 'right', label: 'Right' }
]

const WIDTH_OPTIONS: Option<ContentWidth>[] = [
  { value: 'full', label: 'Full width' },
  { value: 'centered', label: 'Centered' }
]

const TIME_OPTIONS: Option<TimeFormat>[] = [
  { value: '12h', label: '12-hour' },
  { value: '24h', label: '24-hour' }
]

const SPACING_OPTIONS: Option<LineSpacing>[] = [
  { value: 'tight', label: 'Tight' },
  { value: 'normal', label: 'Normal' },
  { value: 'relaxed', label: 'Relaxed' }
]

const LANGUAGES: {
  value: string
  label: string
  flag: string
  greeting: string
  currency: string
}[] = [
  { value: 'en-US', label: 'English (United States)', flag: '🇺🇸', greeting: 'Good afternoon', currency: 'USD' },
  { value: 'en-GB', label: 'English (United Kingdom)', flag: '🇬🇧', greeting: 'Good afternoon', currency: 'GBP' },
  { value: 'es-ES', label: 'Español', flag: '🇪🇸', greeting: 'Buenas tardes', currency: 'EUR' },
  { value: 'fr-FR', label: 'Français', flag: '🇫🇷', greeting: 'Bon après-midi', currency: 'EUR' },
  { value: 'de-DE', label: 'Deutsch', flag: '🇩🇪', greeting: 'Guten Tag', currency: 'EUR' },
  { value: 'ja-JP', label: '日本語', flag: '🇯🇵', greeting: 'こんにちは', currency: 'JPY' },
  { value: 'hi-IN', label: 'हिन्दी', flag: '🇮🇳', greeting: 'नमस्ते', currency: 'INR' }
]

const NUMBER_STYLES: { value: NumberStyle; label: string }[] = [
  { value: 'auto', label: 'Auto' },
  { value: 'en-US', label: 'Comma' },
  { value: 'de-DE', label: 'Dot' },
  { value: 'fr-FR', label: 'Space' },
  { value: 'en-IN', label: 'Indian' }
]

const DATE_FORMATS: DateFormat[] = ['MM/DD/YYYY', 'DD/MM/YYYY', 'YYYY-MM-DD']

const WEEK_STARTS: { value: WeekStart; label: string; dayIndex: number }[] = [
  { value: 'sunday', label: 'Sunday', dayIndex: 0 },
  { value: 'monday', label: 'Monday', dayIndex: 1 },
  { value: 'tuesday', label: 'Tuesday', dayIndex: 2 },
  { value: 'wednesday', label: 'Wednesday', dayIndex: 3 },
  { value: 'thursday', label: 'Thursday', dayIndex: 4 },
  { value: 'friday', label: 'Friday', dayIndex: 5 },
  { value: 'saturday', label: 'Saturday', dayIndex: 6 }
]

const PREVIEW_NAV = ['Home', 'Reports', 'Team', 'Billing']

const PREVIEW_STATS: { label: string; value: string; bars: number[] }[] = [
  { label: 'Revenue', value: '$24.6k', bars: [40, 65, 50, 80, 62] },
  { label: 'Orders', value: '1,284', bars: [55, 40, 70, 58, 75] },
  { label: 'Visitors', value: '8.2k', bars: [30, 45, 60, 52, 88] }
]

const SHORTCUT_ACTIONS: { id: string; label: string; description: string }[] = [
  { id: 'command-palette', label: 'Open command palette', description: 'Search pages, people and actions.' },
  { id: 'toggle-sidebar', label: 'Toggle sidebar', description: 'Expand or collapse the navigation.' },
  { id: 'new-item', label: 'Create new item', description: 'Start a new project or document.' },
  { id: 'focus-search', label: 'Focus search', description: 'Jump straight to the search field.' },
  { id: 'toggle-theme', label: 'Switch color mode', description: 'Cycle through light and dark.' },
  { id: 'open-settings', label: 'Open preferences', description: 'Bring up this dialog from anywhere.' }
]

const DEFAULT_SHORTCUTS: Record<string, string[]> = {
  'command-palette': ['⌘', 'K'],
  'toggle-sidebar': ['⌘', 'B'],
  'new-item': ['⌘', 'N'],
  'focus-search': ['/'],
  'toggle-theme': ['⌘', 'Shift', 'L'],
  'open-settings': ['⌘', ',']
}

const DEFAULT_SETTINGS: Settings = {
  theme: 'system',
  accent: 'indigo',
  font: 'sans',
  radius: 'soft',
  cardStyle: 'bordered',
  density: 'comfortable',
  sidebar: 'expanded',
  sidebarPosition: 'left',
  contentWidth: 'full',
  workspaceName: 'Acme',
  breadcrumbs: true,
  language: 'en-US',
  dateFormat: 'MM/DD/YYYY',
  timeFormat: '12h',
  numberFormat: 'auto',
  weekStart: 'sunday',
  reduceMotion: false,
  highContrast: false,
  underlineLinks: false,
  fontSize: 14,
  lineSpacing: 'normal',
  shortcutsEnabled: true,
  shortcuts: DEFAULT_SHORTCUTS
}

const KEY_LABELS: Record<string, string> = {
  ArrowUp: '↑',
  ArrowDown: '↓',
  ArrowLeft: '←',
  ArrowRight: '→',
  ' ': 'Space',
  Backspace: '⌫'
}

const MODIFIER_KEYS = ['Control', 'Meta', 'Shift', 'Alt']
const SAMPLE_DATE = new Date(2026, 9, 6, 14, 30)

const isTabId = (value: unknown): value is TabId => TABS.some(tab => tab.id === value)

const getKeyLabel = (key: string) => KEY_LABELS[key] ?? (key.length === 1 ? key.toUpperCase() : key)

const formatSampleDate = (format: DateFormat) => {
  if (format === 'MM/DD/YYYY') return '10/06/2026'
  if (format === 'DD/MM/YYYY') return '06/10/2026'

  return '2026-10-06'
}

const formatNumberSample = (numberFormat: NumberStyle, language: string) =>
  new Intl.NumberFormat(numberFormat === 'auto' ? language : numberFormat).format(1234567.89)

const getThemeStyle = (settings: Settings) =>
  ({
    '--radius': RADIUS_VALUES[settings.radius],
    fontFamily: FONT_FAMILIES[settings.font],
    colorScheme: settings.theme === 'system' ? undefined : settings.theme
  }) as CSSProperties

const getThemeClasses = (settings: Settings) => {
  const accent = ACCENTS.find(item => item.id === settings.accent) ?? ACCENTS[0]

  return cn(MODE_CLASSES[settings.theme], accent[settings.theme])
}

const getWeekStrip = (locale: string, weekStart: WeekStart) => {
  const startIndex = WEEK_STARTS.find(item => item.value === weekStart)?.dayIndex ?? 0
  const diff = (SAMPLE_DATE.getDay() - startIndex + 7) % 7
  const formatter = new Intl.DateTimeFormat(locale, { weekday: 'short' })

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(2026, 9, 6 - diff + index)

    return {
      date,
      key: date.toDateString(),
      label: formatter.format(date),
      day: date.getDate(),
      isToday: date.toDateString() === SAMPLE_DATE.toDateString(),
      isWeekend: date.getDay() === 0 || date.getDay() === 6
    }
  })
}

const SettingRow = ({
  label,
  hint,
  htmlFor,
  children
}: {
  label: string
  hint: string
  htmlFor?: string
  children: ReactNode
}) => (
  <div className='flex flex-col gap-3 border-b py-4 last:border-b-0 sm:flex-row sm:items-center sm:justify-between sm:gap-6'>
    <div className='space-y-1'>
      <Label htmlFor={htmlFor} className='text-sm leading-none font-medium'>
        {label}
      </Label>
      <p className='text-muted-foreground text-sm'>{hint}</p>
    </div>
    <div className='w-full shrink-0 sm:w-auto'>{children}</div>
  </div>
)

const Segmented = <T extends string>({
  label,
  value,
  options,
  onChange
}: {
  label: string
  value: T
  options: Option<T>[]
  onChange: (value: T) => void
}) => (
  <Tabs
    value={value}
    onValueChange={(next: unknown) => {
      const match = options.find(option => option.value === next)

      if (match) onChange(match.value)
    }}
  >
    <TabsList aria-label={label} className='bg-muted/50 h-9! w-full flex-row! sm:w-auto'>
      {options.map(option => (
        <TabsTrigger
          key={option.value}
          value={option.value}
          className='w-auto! flex-1 justify-center! gap-1.5 px-3 text-sm'
        >
          {option.icon}
          {option.label}
        </TabsTrigger>
      ))}
    </TabsList>
  </Tabs>
)

const SelectField = <T extends string>({
  id,
  value,
  options,
  onChange
}: {
  id: string
  value: T
  options: Option<T>[]
  onChange: (value: T) => void
}) => (
  <Select
    value={value}
    items={options}
    onValueChange={next => {
      const match = options.find(option => option.value === next)

      if (match) onChange(match.value)
    }}
  >
    <SelectTrigger id={id} className='h-9! w-full sm:w-56'>
      <SelectValue />
    </SelectTrigger>
    <SelectContent>
      <SelectGroup>
        {options.map(option => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectGroup>
    </SelectContent>
  </Select>
)

const AppPreview = ({ settings }: { settings: Settings }) => {
  const isCollapsed = settings.sidebar === 'collapsed'
  const isRight = settings.sidebarPosition === 'right'
  const name = settings.workspaceName.trim() || 'Workspace'

  const spacing =
    settings.density === 'compact' ? 'gap-1.5 p-2' : settings.density === 'spacious' ? 'gap-4 p-4' : 'gap-3 p-3'

  const style = { ...getThemeStyle(settings), fontSize: `${settings.fontSize - 2}px` } as CSSProperties

  return (
    <div
      role='img'
      aria-label='Live preview'
      style={style}
      className={cn(
        'bg-background text-foreground overflow-hidden rounded-[min(var(--radius),2rem)] border shadow-xs transition-colors',
        getThemeClasses(settings)
      )}
    >
      <div className='bg-muted/50 flex items-center gap-1.5 border-b px-3 py-2'>
        {['bg-destructive', 'bg-amber-600 dark:bg-amber-400', 'bg-emerald-600 dark:bg-emerald-400'].map(color => (
          <span key={color} className={cn('size-3 rounded-full', color)} />
        ))}
        <span className='text-muted-foreground bg-background mx-auto max-w-[60%] truncate rounded-md border px-2 py-0.5 text-xs'>
          {name.toLowerCase().replace(/\s+/g, '-')}.app/overview
        </span>
      </div>
      <div className={cn('flex min-h-40 sm:min-h-52', isRight && 'flex-row-reverse')}>
        <div
          className={cn(
            'bg-muted/50 flex shrink-0 flex-col gap-1.5 p-2 transition-all',
            isRight ? 'border-l' : 'border-r',
            isCollapsed ? 'w-11 items-center' : 'w-24 sm:w-32'
          )}
        >
          <div className='mb-1 flex items-center gap-1.5'>
            <span className='bg-primary text-primary-foreground flex size-5 shrink-0 items-center justify-center rounded-md text-xs font-semibold'>
              {name.charAt(0).toUpperCase()}
            </span>
            {!isCollapsed && <span className='truncate font-semibold'>{name}</span>}
          </div>
          {PREVIEW_NAV.map((item, index) => (
            <span
              key={item}
              className={cn(
                'text-muted-foreground flex items-center gap-1.5 rounded-md px-1.5 py-1 text-xs',
                index === 0 && 'bg-background text-foreground shadow-xs'
              )}
            >
              <span
                className={cn('size-2 shrink-0 rounded-sm', index === 0 ? 'bg-primary' : 'bg-muted-foreground/40')}
              />
              {!isCollapsed && <span className='truncate'>{item}</span>}
            </span>
          ))}
        </div>
        <div className='flex-1 overflow-hidden'>
          <div
            className={cn(
              'flex min-h-40 flex-col transition-all sm:min-h-52',
              spacing,
              settings.contentWidth === 'centered' && 'mx-auto max-w-[85%]'
            )}
          >
            {settings.breadcrumbs && <p className='text-muted-foreground truncate text-xs'>{name} / Overview</p>}
            <div className='flex items-center justify-between gap-2'>
              <p className='truncate text-sm font-semibold'>Overview</p>
              <span className='bg-primary text-primary-foreground shrink-0 rounded-md px-2 py-0.5 text-xs'>
                New report
              </span>
            </div>
            <div className='grid grid-cols-2 gap-2 sm:grid-cols-3'>
              {PREVIEW_STATS.map((stat, index) => (
                <Card
                  key={stat.label}
                  className={cn(
                    'gap-1 rounded-[min(var(--radius),1.5rem)] p-2 shadow-none ring-0',
                    CARD_STYLE_CLASSES[settings.cardStyle],
                    index === 2 && 'max-sm:hidden'
                  )}
                >
                  <p className='text-muted-foreground truncate text-xs'>{stat.label}</p>
                  <p className='font-semibold'>{stat.value}</p>
                  <div className='flex h-4 items-end gap-0.5'>
                    {stat.bars.map((bar, barIndex) => (
                      <span key={barIndex} style={{ height: `${bar}%` }} className='bg-primary/70 w-full rounded-sm' />
                    ))}
                  </div>
                </Card>
              ))}
            </div>
            <div className='mt-auto space-y-1'>
              <div className='text-muted-foreground flex justify-between text-xs'>
                <span>Monthly goal</span>
                <span>68%</span>
              </div>
              <div className='bg-primary/15 h-1.5 overflow-hidden rounded-full'>
                <div className='bg-primary h-full w-2/3 rounded-full' />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

const LocalePreview = ({ settings }: { settings: Settings }) => {
  const locale = LANGUAGES.find(item => item.value === settings.language) ?? LANGUAGES[0]
  const week = getWeekStrip(settings.language, settings.weekStart)

  const fullDate = new Intl.DateTimeFormat(settings.language, { dateStyle: 'full' }).format(SAMPLE_DATE)
  const monthLabel = new Intl.DateTimeFormat(settings.language, { month: 'long', year: 'numeric' }).format(SAMPLE_DATE)

  const time = new Intl.DateTimeFormat(settings.language, {
    hour: 'numeric',
    minute: '2-digit',
    hour12: settings.timeFormat === '12h'
  }).format(SAMPLE_DATE)

  const money = new Intl.NumberFormat(settings.language, { style: 'currency', currency: locale.currency }).format(
    1234.5
  )

  const firstDay = new Intl.DateTimeFormat(settings.language, { weekday: 'long' }).format(week[0].date)

  const chips = [locale.value, locale.currency, settings.timeFormat === '12h' ? '12-hour clock' : '24-hour clock']

  const stats = [
    { label: 'Date', value: formatSampleDate(settings.dateFormat) },
    { label: 'Time', value: time },
    { label: 'Amount', value: money },
    { label: 'Number', value: formatNumberSample(settings.numberFormat, settings.language) }
  ]

  return (
    <div
      style={{ fontFamily: FONT_FAMILIES[settings.font] }}
      className='bg-background text-foreground overflow-hidden rounded-xl border shadow-xs transition-colors'
    >
      <div className='bg-muted/50 flex items-center gap-3 border-b p-4'>
        <span
          aria-hidden='true'
          className='bg-background border-primary ring-primary/20 flex size-12 shrink-0 items-center justify-center rounded-xl border text-2xl ring-4'
        >
          {locale.flag}
        </span>
        <div className='flex-1 space-y-1'>
          <p className='text-muted-foreground truncate text-xs font-medium tracking-wide uppercase'>{locale.label}</p>
          <p className='truncate text-lg leading-tight font-semibold sm:text-xl'>{locale.greeting}</p>
          <p className='text-muted-foreground truncate text-sm'>{fullDate}</p>
        </div>
        <div className='hidden shrink-0 flex-col items-end gap-1 sm:flex'>
          {chips.map(chip => (
            <span key={chip} className='bg-background rounded-md border px-2 py-0.5 font-mono text-xs'>
              {chip}
            </span>
          ))}
        </div>
      </div>
      <div className='grid grid-cols-2 gap-2 p-3 sm:grid-cols-4 sm:p-4 sm:pb-3'>
        {stats.map(stat => (
          <Card
            key={stat.label}
            className={cn('gap-0.5 px-3 py-2 shadow-none ring-0', CARD_STYLE_CLASSES[settings.cardStyle])}
          >
            <p className='text-muted-foreground text-xs'>{stat.label}</p>
            <p className='truncate text-sm font-semibold'>{stat.value}</p>
          </Card>
        ))}
      </div>
      <div className='space-y-2.5 p-3 pt-1 sm:p-4 sm:pt-1'>
        <div className='flex items-center justify-between gap-2'>
          <p className='truncate text-sm font-semibold capitalize'>{monthLabel}</p>
          <span className='text-muted-foreground bg-muted/50 shrink-0 rounded-md border px-2 py-0.5 text-xs'>
            Starts on <span className='text-foreground font-medium capitalize'>{firstDay}</span>
          </span>
        </div>
        <div className='grid grid-cols-7 gap-1.5'>
          {week.map((item, index) => (
            <Card
              key={item.key}
              className={cn(
                'items-center gap-1 border py-2 shadow-none ring-0 transition-colors',
                item.isWeekend ? 'bg-muted/50 text-muted-foreground' : 'bg-card',
                item.isToday && 'bg-primary text-primary-foreground border-primary shadow-sm'
              )}
            >
              <span className='max-w-full truncate px-0.5 text-xs font-medium tracking-wide uppercase opacity-80'>
                {item.label}
              </span>
              <span className='text-base leading-none font-semibold tabular-nums'>{item.day}</span>
              <span
                className={cn(
                  'size-1 rounded-full',
                  item.isToday ? 'bg-primary-foreground' : index === 0 ? 'bg-primary' : 'bg-transparent'
                )}
              />
            </Card>
          ))}
        </div>
        <div className='text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-1 text-xs'>
          <span className='flex items-center gap-1.5'>
            <span className='bg-primary size-1.5 rounded-full' />
            Week start
          </span>
          <span className='flex items-center gap-1.5'>
            <span className='bg-primary size-2.5 rounded-sm' />
            Today
          </span>
          <span className='flex items-center gap-1.5'>
            <span className='bg-muted/50 size-2.5 rounded-sm border' />
            Weekend
          </span>
        </div>
      </div>
    </div>
  )
}

type Props = {
  trigger: ReactElement
  defaultOpen?: boolean
  className?: string
}

const PreferencesDialog = ({ defaultOpen = false, trigger, className }: Props) => {
  // States
  const [open, setOpen] = useState(defaultOpen)
  const [tab, setTab] = useState<TabId>('theme')
  const [saved, setSaved] = useState<Settings>(DEFAULT_SETTINGS)
  const [draft, setDraft] = useState<Settings>(DEFAULT_SETTINGS)
  const [justSaved, setJustSaved] = useState(false)
  const [shortcutQuery, setShortcutQuery] = useState('')
  const [recordingId, setRecordingId] = useState<string | null>(null)
  const [shortcutError, setShortcutError] = useState<string | null>(null)

  // Vars
  const isDirty = JSON.stringify(draft) !== JSON.stringify(saved)
  const copy = TAB_COPY[tab]
  const normalizedQuery = shortcutQuery.trim().toLowerCase()
  const visibleShortcuts = SHORTCUT_ACTIONS.filter(action => action.label.toLowerCase().includes(normalizedQuery))

  const lineHeight = draft.lineSpacing === 'tight' ? 1.3 : draft.lineSpacing === 'relaxed' ? 1.9 : 1.6

  const languageOptions: Option<string>[] = LANGUAGES.map(item => ({ value: item.value, label: item.label }))

  const dateFormatOptions: Option<DateFormat>[] = DATE_FORMATS.map(format => ({
    value: format,
    label: `${format} (${formatSampleDate(format)})`
  }))

  const numberFormatOptions: Option<NumberStyle>[] = NUMBER_STYLES.map(item => ({
    value: item.value,
    label: `${item.label} (${formatNumberSample(item.value, draft.language)})`
  }))

  const weekStartOptions: Option<WeekStart>[] = WEEK_STARTS.map(item => ({ value: item.value, label: item.label }))

  useEffect(() => {
    if (!justSaved) return

    const timer = setTimeout(() => setJustSaved(false), 2500)

    return () => clearTimeout(timer)
  }, [justSaved])

  const update = <K extends keyof Settings>(key: K, value: Settings[K]) => {
    setDraft(prev => ({ ...prev, [key]: value }))
  }

  const handleOpenChange = (next: boolean) => {
    setOpen(next)

    if (!next) {
      setDraft(saved)
      setTab('theme')
      setShortcutQuery('')
      setRecordingId(null)
      setShortcutError(null)
    }
  }

  const handleSave = () => {
    setSaved(draft)
    setJustSaved(true)
  }

  const handleReset = () => {
    setDraft(DEFAULT_SETTINGS)
    setRecordingId(null)
    setShortcutError(null)
  }

  const resetShortcuts = () => {
    update('shortcuts', DEFAULT_SHORTCUTS)
    setRecordingId(null)
    setShortcutError(null)
  }

  const handleRecord = (event: KeyboardEvent<HTMLButtonElement>, actionId: string) => {
    event.preventDefault()

    if (event.key === 'Escape') {
      setRecordingId(null)
      setShortcutError(null)

      return
    }

    if (MODIFIER_KEYS.includes(event.key)) return

    const combo = [
      event.ctrlKey && 'Ctrl',
      event.metaKey && '⌘',
      event.altKey && 'Alt',
      event.shiftKey && 'Shift',
      getKeyLabel(event.key)
    ].filter((part): part is string => typeof part === 'string')

    const conflict = SHORTCUT_ACTIONS.find(
      action => action.id !== actionId && draft.shortcuts[action.id].join('+') === combo.join('+')
    )

    if (conflict) {
      setShortcutError(`${combo.join(' + ')} is already used by “${conflict.label}”.`)

      return
    }

    update('shortcuts', { ...draft.shortcuts, [actionId]: combo })
    setRecordingId(null)
    setShortcutError(null)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={trigger} />
      <DialogContent
        className={cn(
          'flex h-[calc(100dvh-2rem)] gap-0 overflow-hidden p-0 sm:h-170 sm:max-h-[calc(100dvh-2rem)] sm:max-w-[min(56rem,calc(100%-2rem))]',
          className
        )}
      >
        <Tabs
          value={tab}
          onValueChange={(value: unknown) => {
            if (isTabId(value)) setTab(value)
          }}
          orientation='vertical'
          className='h-full min-h-0 w-full gap-0 max-md:flex-col'
        >
          <div className='bg-muted/50 flex shrink-0 flex-col gap-3 border-b p-3 sm:p-4 md:w-56 md:gap-4 md:border-r md:border-b-0'>
            <div className='space-y-1 pr-8 md:pr-0'>
              <DialogTitle className='text-base font-semibold'>Preferences</DialogTitle>
              <DialogDescription className='text-xs max-sm:sr-only'>
                Personalize how your workspace looks and behaves.
              </DialogDescription>
            </div>
            <TabsList className='grid w-full grid-cols-5 gap-1 bg-transparent p-0 sm:flex sm:flex-row! sm:justify-start sm:overflow-x-auto md:flex-col! md:overflow-visible'>
              {TABS.map(item => (
                <TabsTrigger
                  key={item.id}
                  value={item.id}
                  aria-label={item.label}
                  className='h-9 flex-none justify-center! gap-2.5 px-0 text-sm sm:w-auto! sm:justify-start! sm:px-3 md:w-full!'
                >
                  {item.icon}
                  <span className='max-sm:sr-only'>{item.label}</span>
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          <div className='flex min-h-0 flex-1 flex-col'>
            <div className='min-h-0 flex-1 overflow-y-auto'>
              <div className='bg-background sticky top-0 z-10 space-y-4 px-4 pt-4 pb-3 sm:px-6 sm:pt-5'>
                <div className='space-y-1 pr-8'>
                  <h3 className='text-lg font-semibold'>{copy.title}</h3>
                  <p className='text-muted-foreground text-sm'>{copy.description}</p>
                </div>
                {(tab === 'theme' || tab === 'layout') && <AppPreview settings={draft} />}
              </div>

              <div className='px-4 pb-4 sm:px-6 sm:pb-5'>
                <TabsContent value='theme' className='space-y-2'>
                  <SettingRow label='Color mode' hint='Match your device or pick a fixed mode.'>
                    <Segmented
                      label='Color mode'
                      value={draft.theme}
                      options={THEME_OPTIONS}
                      onChange={value => update('theme', value)}
                    />
                  </SettingRow>
                  <SettingRow label='Accent color' hint='Used for buttons, links and highlights.'>
                    <div className='flex flex-wrap gap-2.5' role='radiogroup' aria-label='Accent color'>
                      {ACCENTS.map(item => (
                        <button
                          key={item.id}
                          type='button'
                          role='radio'
                          aria-checked={draft.accent === item.id}
                          aria-label={item.label}
                          title={item.label}
                          onClick={() => update('accent', item.id)}
                          className={cn(
                            item.swatch,
                            'focus-visible:ring-ring/50 ring-offset-background flex size-8 items-center justify-center rounded-full text-white ring-offset-2 transition-all outline-none hover:scale-110 focus-visible:ring-3',
                            draft.accent === item.id && cn('ring-2', item.ring)
                          )}
                        >
                          {draft.accent === item.id && (
                            <IconPlaceholder
                              lucide='CheckIcon'
                              tabler='IconCheck'
                              hugeicons='Tick02Icon'
                              phosphor='CheckIcon'
                              remixicon='RiCheckLine'
                              className='size-3.5'
                            />
                          )}
                        </button>
                      ))}
                    </div>
                  </SettingRow>
                  <SettingRow label='Font' hint='Typeface used across the interface.' htmlFor='pref-font-family'>
                    <SelectField
                      id='pref-font-family'
                      value={draft.font}
                      options={FONT_OPTIONS}
                      onChange={value => update('font', value)}
                    />
                  </SettingRow>
                  <SettingRow label='Corner radius' hint='How rounded cards and buttons feel.'>
                    <Segmented
                      label='Corner radius'
                      value={draft.radius}
                      options={RADII}
                      onChange={value => update('radius', value)}
                    />
                  </SettingRow>
                  <SettingRow label='Card style' hint='Border, shadow or flat surfaces.'>
                    <Segmented
                      label='Card style'
                      value={draft.cardStyle}
                      options={CARD_STYLE_OPTIONS}
                      onChange={value => update('cardStyle', value)}
                    />
                  </SettingRow>
                  <SettingRow label='Density' hint='Space between elements on every page.'>
                    <Segmented
                      label='Density'
                      value={draft.density}
                      options={DENSITY_OPTIONS}
                      onChange={value => update('density', value)}
                    />
                  </SettingRow>
                </TabsContent>

                <TabsContent value='layout' className='space-y-2'>
                  <SettingRow label='Sidebar' hint='Keep navigation labels visible or save space.'>
                    <Segmented
                      label='Sidebar'
                      value={draft.sidebar}
                      options={SIDEBAR_OPTIONS}
                      onChange={value => update('sidebar', value)}
                    />
                  </SettingRow>
                  <SettingRow label='Sidebar position' hint='Dock the navigation to either side.'>
                    <Segmented
                      label='Sidebar position'
                      value={draft.sidebarPosition}
                      options={SIDEBAR_POSITION_OPTIONS}
                      onChange={value => update('sidebarPosition', value)}
                    />
                  </SettingRow>
                  <SettingRow label='Content width' hint='Stretch pages edge to edge or keep them focused.'>
                    <Segmented
                      label='Content width'
                      value={draft.contentWidth}
                      options={WIDTH_OPTIONS}
                      onChange={value => update('contentWidth', value)}
                    />
                  </SettingRow>
                  <SettingRow
                    label='Workspace name'
                    hint='Shown in the sidebar and page paths.'
                    htmlFor='pref-workspace'
                  >
                    <Input
                      id='pref-workspace'
                      maxLength={18}
                      placeholder='Workspace name'
                      className='h-9 w-full sm:w-56'
                      value={draft.workspaceName}
                      onChange={event => update('workspaceName', event.target.value)}
                    />
                  </SettingRow>
                  <SettingRow
                    label='Show breadcrumbs'
                    hint='Display the page path above each title.'
                    htmlFor='pref-breadcrumbs'
                  >
                    <Switch
                      id='pref-breadcrumbs'
                      checked={draft.breadcrumbs}
                      onCheckedChange={value => update('breadcrumbs', value)}
                    />
                  </SettingRow>
                </TabsContent>

                <TabsContent value='language' className='space-y-2'>
                  <LocalePreview settings={draft} />
                  <SettingRow label='Language' hint='Used for dates, numbers and sorting.' htmlFor='pref-language'>
                    <SelectField
                      id='pref-language'
                      value={draft.language}
                      options={languageOptions}
                      onChange={value => update('language', value)}
                    />
                  </SettingRow>
                  <SettingRow label='Date format' hint='How dates appear in tables and forms.' htmlFor='pref-date'>
                    <SelectField
                      id='pref-date'
                      value={draft.dateFormat}
                      options={dateFormatOptions}
                      onChange={value => update('dateFormat', value)}
                    />
                  </SettingRow>
                  <SettingRow label='Time format' hint='Twelve or twenty-four hour clock.'>
                    <Segmented
                      label='Time format'
                      value={draft.timeFormat}
                      options={TIME_OPTIONS}
                      onChange={value => update('timeFormat', value)}
                    />
                  </SettingRow>
                  <SettingRow label='Number format' hint='Thousands and decimal separators.' htmlFor='pref-number'>
                    <SelectField
                      id='pref-number'
                      value={draft.numberFormat}
                      options={numberFormatOptions}
                      onChange={value => update('numberFormat', value)}
                    />
                  </SettingRow>
                  <SettingRow label='First day of week' hint='Used by calendars and schedules.' htmlFor='pref-week'>
                    <SelectField
                      id='pref-week'
                      value={draft.weekStart}
                      options={weekStartOptions}
                      onChange={value => update('weekStart', value)}
                    />
                  </SettingRow>
                </TabsContent>

                <TabsContent value='accessibility' className='space-y-2'>
                  <Card
                    className={cn(
                      'bg-muted/50 gap-2 border p-4 shadow-none ring-0',
                      draft.highContrast && 'border-foreground bg-background'
                    )}
                  >
                    <div className='flex items-center gap-2'>
                      <span
                        className={cn('bg-primary size-2.5 rounded-full', !draft.reduceMotion && 'animate-pulse')}
                        aria-hidden='true'
                      />
                      <p className={cn('text-xs', draft.highContrast ? 'text-foreground' : 'text-muted-foreground')}>
                        {draft.reduceMotion ? 'Animations are paused' : 'Animations are playing'}
                      </p>
                    </div>
                    <p
                      style={{ fontSize: `${draft.fontSize}px`, lineHeight }}
                      className={cn(draft.highContrast ? 'text-foreground font-medium' : 'text-foreground/80')}
                    >
                      Your reports are ready. Open the{' '}
                      <span
                        className={cn(
                          'text-primary font-medium',
                          draft.underlineLinks && 'underline underline-offset-2'
                        )}
                      >
                        weekly summary
                      </span>{' '}
                      to review revenue, orders and team activity.
                    </p>
                  </Card>
                  <SettingRow label='Reduce motion' hint='Pause animations and transitions.' htmlFor='pref-motion'>
                    <Switch
                      id='pref-motion'
                      checked={draft.reduceMotion}
                      onCheckedChange={value => update('reduceMotion', value)}
                    />
                  </SettingRow>
                  <SettingRow label='High contrast' hint='Stronger borders and darker text.' htmlFor='pref-contrast'>
                    <Switch
                      id='pref-contrast'
                      checked={draft.highContrast}
                      onCheckedChange={value => update('highContrast', value)}
                    />
                  </SettingRow>
                  <SettingRow
                    label='Underline links'
                    hint='Make links obvious without relying on color.'
                    htmlFor='pref-links'
                  >
                    <Switch
                      id='pref-links'
                      checked={draft.underlineLinks}
                      onCheckedChange={value => update('underlineLinks', value)}
                    />
                  </SettingRow>
                  <SettingRow label='Text size' hint={`Currently ${draft.fontSize}px.`} htmlFor='pref-font'>
                    <div className='flex items-center gap-3 sm:w-52'>
                      <Slider
                        id='pref-font'
                        min={12}
                        max={20}
                        step={1}
                        value={[draft.fontSize]}
                        onValueChange={value => update('fontSize', typeof value === 'number' ? value : value[0])}
                      />
                      <span className='w-9 shrink-0 text-right text-sm tabular-nums'>{draft.fontSize}px</span>
                    </div>
                  </SettingRow>
                  <SettingRow label='Line spacing' hint='Space between lines of text.'>
                    <Segmented
                      label='Line spacing'
                      value={draft.lineSpacing}
                      options={SPACING_OPTIONS}
                      onChange={value => update('lineSpacing', value)}
                    />
                  </SettingRow>
                </TabsContent>

                <TabsContent value='shortcuts' className='space-y-3'>
                  <Card className='bg-muted/50 flex-row items-center justify-between gap-4 border p-3 shadow-none ring-0'>
                    <div className='space-y-0.5'>
                      <Label htmlFor='pref-shortcuts' className='text-sm leading-3.5 font-medium'>
                        Enable keyboard shortcuts
                      </Label>
                      <p className='text-muted-foreground text-xs'>Turn off to avoid conflicts with assistive tools.</p>
                    </div>
                    <Switch
                      id='pref-shortcuts'
                      checked={draft.shortcutsEnabled}
                      onCheckedChange={value => update('shortcutsEnabled', value)}
                    />
                  </Card>

                  <div className='flex flex-col gap-2 sm:flex-row'>
                    <div className='relative flex-1'>
                      <IconPlaceholder
                        lucide='SearchIcon'
                        tabler='IconSearch'
                        hugeicons='SearchIcon'
                        phosphor='MagnifyingGlassIcon'
                        remixicon='RiSearchLine'
                        className='text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2'
                      />
                      <Input
                        aria-label='Search shortcuts'
                        placeholder='Search shortcuts'
                        className='h-9 pl-8'
                        value={shortcutQuery}
                        onChange={event => setShortcutQuery(event.target.value)}
                      />
                    </div>
                    <Button variant='outline' onClick={resetShortcuts}>
                      <IconPlaceholder
                        lucide='RotateCcwIcon'
                        tabler='IconRotate'
                        hugeicons='RefreshIcon'
                        phosphor='ArrowCounterClockwiseIcon'
                        remixicon='RiResetLeftLine'
                        className='size-4'
                      />
                      Restore defaults
                    </Button>
                  </div>

                  {shortcutError && (
                    <p role='alert' className='text-destructive text-sm'>
                      {shortcutError}
                    </p>
                  )}

                  <ul
                    aria-disabled={!draft.shortcutsEnabled}
                    className={cn(
                      'divide-y rounded-lg border',
                      !draft.shortcutsEnabled && 'pointer-events-none opacity-50'
                    )}
                  >
                    {visibleShortcuts.map(action => (
                      <li
                        key={action.id}
                        className='flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4'
                      >
                        <div className='space-y-0.5'>
                          <p className='text-sm font-medium'>{action.label}</p>
                          <p className='text-muted-foreground text-xs sm:truncate'>{action.description}</p>
                        </div>
                        <div className='flex shrink-0 items-center justify-between gap-2 sm:justify-end'>
                          {recordingId === action.id ? (
                            <button
                              type='button'
                              autoFocus
                              onKeyDown={event => handleRecord(event, action.id)}
                              onBlur={() => setRecordingId(null)}
                              className='border-primary text-primary ring-primary/30 rounded-md border border-dashed px-2.5 py-1 text-xs ring-3 outline-none'
                            >
                              Press new keys…
                            </button>
                          ) : (
                            <>
                              <KbdGroup>
                                {draft.shortcuts[action.id].map((key, index) => (
                                  <Kbd key={`${key}-${index}`}>{key}</Kbd>
                                ))}
                              </KbdGroup>
                              <Button
                                variant='ghost'
                                size='icon-sm'
                                aria-label={`Change shortcut for ${action.label}`}
                                onClick={() => {
                                  setShortcutError(null)
                                  setRecordingId(action.id)
                                }}
                              >
                                <IconPlaceholder
                                  lucide='PencilIcon'
                                  tabler='IconPencil'
                                  hugeicons='PencilEdit01Icon'
                                  phosphor='PencilSimpleIcon'
                                  remixicon='RiPencilLine'
                                  className='size-3.5'
                                />
                              </Button>
                            </>
                          )}
                        </div>
                      </li>
                    ))}
                    {visibleShortcuts.length === 0 && (
                      <li className='text-muted-foreground p-6 text-center text-sm'>
                        No shortcuts match “{shortcutQuery}”.
                      </li>
                    )}
                  </ul>
                </TabsContent>
              </div>
            </div>

            <div className='flex flex-col gap-3 border-t px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-4'>
              <p className='text-muted-foreground flex items-center gap-2 text-sm'>
                {isDirty ? (
                  <>
                    <span className='size-2 rounded-full bg-amber-600 dark:bg-amber-400' />
                    Unsaved changes
                  </>
                ) : justSaved ? (
                  <>
                    <span className='size-2 rounded-full bg-emerald-600 dark:bg-emerald-400' />
                    Preferences saved
                  </>
                ) : (
                  'All changes saved'
                )}
              </p>
              <div className='flex justify-end gap-2'>
                <Button variant='ghost' onClick={handleReset}>
                  Reset
                </Button>
                <Button variant='outline' onClick={() => handleOpenChange(false)}>
                  Cancel
                </Button>
                <Button disabled={!isDirty} onClick={handleSave}>
                  Save changes
                </Button>
              </div>
            </div>
          </div>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}

export default PreferencesDialog
