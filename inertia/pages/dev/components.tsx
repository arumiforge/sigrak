import { useState, type ReactNode } from 'react'
import { Head } from '@inertiajs/react'
import { Icon } from '~/components/icon'
import { AutosaveStatus, type AutosaveState } from '~/components/patterns/autosave_status'
import { BentoCell, BentoGrid } from '~/components/patterns/bento_grid'
import { Eyebrow } from '~/components/patterns/eyebrow'
import { FormField } from '~/components/patterns/form_field'
import { IconBox } from '~/components/patterns/icon_box'
import {
  CATEGORY_TONES,
  ICON_BOX_SIZES,
  type IconBoxTone,
} from '~/components/patterns/icon_box_tones'
import { StatCard } from '~/components/patterns/stat_card'
import { Section } from '~/components/section'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '~/components/ui/accordion'
import { Alert, AlertActions, AlertDescription, AlertTitle } from '~/components/ui/alert'
import { Autocomplete } from '~/components/ui/autocomplete'
import { Avatar, AvatarFallback, AvatarGroup, initials } from '~/components/ui/avatar'
import { Badge } from '~/components/ui/badge'
import { Breadcrumbs } from '~/components/ui/breadcrumb'
import { Button } from '~/components/ui/button'
import { Checkbox } from '~/components/ui/checkbox'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '~/components/ui/collapsible'
import { Combobox } from '~/components/ui/combobox'
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from '~/components/ui/context_menu'
import { DatePicker, DateRangePicker, type IsoRange } from '~/components/ui/date_picker'
import { HoverPreview } from '~/components/ui/hover_card'
import { Input } from '~/components/ui/input'
import { MaskedInput } from '~/components/ui/input_mask'
import { Kbd, Shortcut } from '~/components/ui/kbd'
import { MultiSelect } from '~/components/ui/multi_select'
import { PhoneInput } from '~/components/ui/phone_input'
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '~/components/ui/popover'
import { CircularProgress, Progress } from '~/components/ui/progress'
import { RadioCard, RadioGroup, RadioGroupItem } from '~/components/ui/radio_group'
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '~/components/ui/resizable'
import { ScrollArea } from '~/components/ui/scroll_area'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select'
import { Separator } from '~/components/ui/separator'
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '~/components/ui/sheet'
import { Stepper } from '~/components/ui/stepper'
import { Switch } from '~/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '~/components/ui/tabs'
import { Textarea } from '~/components/ui/textarea'
import { Hint, TooltipProvider } from '~/components/ui/tooltip'
import { useT } from '~/lib/i18n'
import type { Option } from '~/lib/option_filter'

/**
 * Components gallery (UX-02), development and test only (start/routes/dev.ts):
 * every base component and pattern with sample data, in light and dark,
 * for building screens and for the screenshots in docs/screenshots/ux02/.
 */

const SUBJECTS: Option[] = [
  { value: 'pai', label: 'Pendidikan Agama Islam dan Budi Pekerti', keywords: ['PAI'] },
  { value: 'pp', label: 'Pendidikan Pancasila', keywords: ['PPKn'] },
  { value: 'bind', label: 'Bahasa Indonesia' },
  { value: 'mtk', label: 'Matematika', keywords: ['MTK'] },
  { value: 'ipas', label: 'Ilmu Pengetahuan Alam dan Sosial', keywords: ['IPAS'] },
  { value: 'seni', label: 'Seni Musik' },
  { value: 'pjok', label: 'Pendidikan Jasmani, Olahraga, dan Kesehatan', keywords: ['PJOK'] },
  { value: 'bing', label: 'Bahasa Inggris' },
]

const SCHOOLS: Option[] = [
  { value: '1', label: 'SD Negeri Contoh 1', description: 'Kec. Semarang Tengah' },
  { value: '2', label: 'SD Negeri Contoh 2', description: 'Kec. Semarang Barat' },
  { value: '3', label: 'MI Contoh Al-Hikmah', description: 'Kec. Tembalang' },
  { value: '4', label: 'SD Islam Contoh', description: 'Kec. Banyumanik' },
]

const DISTRICTS: Option[] = [
  { value: 'st', label: 'Semarang Tengah' },
  { value: 'sb', label: 'Semarang Barat' },
  { value: 'su', label: 'Semarang Utara' },
  { value: 'tb', label: 'Tembalang' },
  { value: 'bm', label: 'Banyumanik' },
  { value: 'gn', label: 'Gunungpati' },
]

const TEACHERS = ['Siti Aminah', 'Budi Santoso', 'Rina Wulandari', 'Ahmad Fauzi']

const AUTOSAVE_STATES: AutosaveState[] = ['dirty', 'saving', 'saved', 'offline', 'error']

function Showcase({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="grid content-start gap-3">
      <h3 className="text-sm font-semibold text-muted-foreground">{title}</h3>
      {children}
    </div>
  )
}

export default function ComponentsGallery() {
  const t = useT()
  const [autosave, setAutosave] = useState<AutosaveState>('saved')
  const [name, setName] = useState('')
  const [note, setNote] = useState('')
  const [nik, setNik] = useState('')
  const [phone, setPhone] = useState('0812-3456-7890')
  const [time, setTime] = useState('07.30')
  const [subject, setSubject] = useState<string | null>('mtk')
  const [subjects, setSubjects] = useState<string[]>(['bind', 'mtk', 'ipas', 'pp'])
  const [schoolText, setSchoolText] = useState('')
  const [agree, setAgree] = useState(true)
  const [notify, setNotify] = useState(true)
  const [date, setDate] = useState<string | null>('2026-11-25')
  const [range, setRange] = useState<IsoRange>({ from: '2026-12-22', until: '2027-01-02' })
  const [step, setStep] = useState(1)
  const [showMore, setShowMore] = useState(false)

  const steps = [
    { id: 'class', title: t('dev_gallery.navigation.step_1') },
    {
      id: 'material',
      title: t('dev_gallery.navigation.step_2'),
      description: t('dev_gallery.navigation.step_2_hint'),
    },
    { id: 'review', title: t('dev_gallery.navigation.step_3') },
    { id: 'save', title: t('dev_gallery.navigation.step_4') },
  ]

  const statusTones: IconBoxTone[] = [
    'neutral',
    'primary',
    'success',
    'warning',
    'info',
    'destructive',
  ]

  return (
    <TooltipProvider>
      <Head title={t('dev_gallery.title')} />
      <header className="mb-6">
        <hgroup>
          <Eyebrow icon="lab">{t('dev_gallery.eyebrow')}</Eyebrow>
          <h1 className="text-2xl font-bold sm:text-3xl">{t('dev_gallery.title')}</h1>
        </hgroup>
        <p className="mt-1 max-w-prose text-sm text-muted-foreground">{t('dev_gallery.intro')}</p>
      </header>

      <div className="grid gap-6">
        {/* Patterns */}
        <Section title={t('dev_gallery.sections.patterns')}>
          <div className="grid gap-8">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <Showcase title={t('dev_gallery.icon_box.sizes')}>
                <div className="flex flex-wrap items-end gap-3">
                  {ICON_BOX_SIZES.map((size) => (
                    <IconBox key={size} icon="school" size={size} tone="primary" />
                  ))}
                  <IconBox icon="user" size="lg" tone="neutral" shape="circle" />
                </div>
              </Showcase>
              <Showcase title={t('dev_gallery.icon_box.tones')}>
                <div className="flex flex-wrap gap-3">
                  {statusTones.map((tone) => (
                    <IconBox key={tone} icon="sparkles" tone={tone} />
                  ))}
                  <IconBox icon="sparkles" tone="brand" label={t('dev_gallery.icon_box.brand')} />
                  <span className="rounded-xl bg-gradient-brand p-1.5">
                    <IconBox icon="sparkles" tone="glass" label={t('dev_gallery.icon_box.glass')} />
                  </span>
                </div>
              </Showcase>
              <Showcase title={t('dev_gallery.eyebrow_demo.eyebrow')}>
                <hgroup>
                  <Eyebrow>{t('dev_gallery.eyebrow_demo.eyebrow')}</Eyebrow>
                  <p className="text-xl font-bold">{t('dev_gallery.eyebrow_demo.heading')}</p>
                </hgroup>
              </Showcase>
            </div>

            <Showcase title={t('dev_gallery.icon_box.categories')}>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {[...CATEGORY_TONES, 'category-other' as const].map((tone, index) => (
                  <li key={tone} className="flex items-center gap-2 text-sm">
                    <IconBox icon={index === 8 ? 'more' : 'curriculum'} tone={tone} size="sm" />
                    {index === 8
                      ? t('dev_gallery.icon_box.other')
                      : t('dev_gallery.icon_box.category', { number: index + 1 })}
                  </li>
                ))}
              </ul>
            </Showcase>

            <BentoGrid>
              <BentoCell size="2x1" surface="brand" index={0} className="justify-between gap-4">
                <div className="flex items-start justify-between gap-4">
                  <hgroup>
                    <p className="mb-1 text-xs font-semibold tracking-[0.06em] uppercase opacity-90">
                      {t('dev_gallery.stats.hero_eyebrow')}
                    </p>
                    <p className="text-2xl font-bold">{t('dev_gallery.stats.hero_title')}</p>
                  </hgroup>
                  <IconBox icon="success" tone="glass" size="lg" />
                </div>
                <p className="max-w-md text-sm">{t('dev_gallery.stats.hero_body')}</p>
              </BentoCell>
              <BentoCell index={1} className="p-0">
                <StatCard
                  className="h-full border-0 shadow-none"
                  label={t('dev_gallery.stats.attendance')}
                  value={96.4}
                  decimals={1}
                  unit={t('dev_gallery.stats.unit_percent')}
                  icon="users"
                  tone="success"
                  hint={t('dev_gallery.stats.attendance_hint')}
                />
              </BentoCell>
              <BentoCell index={2} className="p-0">
                <StatCard
                  className="h-full border-0 shadow-none"
                  label={t('dev_gallery.stats.journals')}
                  value={42}
                  icon="proposals"
                  tone="category-4"
                  trend={{
                    direction: 'up',
                    value: '12 %',
                    good: true,
                    context: t('dev_gallery.stats.journals_context'),
                  }}
                />
              </BentoCell>
              <BentoCell index={3} className="p-0">
                <StatCard
                  className="h-full border-0 shadow-none"
                  label={t('dev_gallery.stats.documents')}
                  value={1250}
                  unit={t('dev_gallery.stats.unit_documents')}
                  icon="story"
                  tone="category-1"
                  trend={{
                    direction: 'down',
                    value: '3 %',
                    good: false,
                    context: t('dev_gallery.stats.documents_context'),
                  }}
                />
              </BentoCell>
              <BentoCell size="2x1" surface="gradient" index={4} className="justify-center gap-3">
                <div className="flex items-center gap-4">
                  <CircularProgress
                    value={64}
                    label="64 %"
                    aria-label={t('dev_gallery.stats.progress_title')}
                  />
                  <div className="grid gap-1">
                    <p className="font-bold">{t('dev_gallery.stats.progress_title')}</p>
                    <p className="text-sm text-muted-foreground">
                      {t('dev_gallery.stats.progress_body')}
                    </p>
                  </div>
                </div>
              </BentoCell>
              <BentoCell index={5} interactive className="justify-between gap-3">
                <Showcase title={t('dev_gallery.autosave.title')}>
                  <AutosaveStatus
                    state={autosave}
                    savedAt={new Date('2026-11-30T00:30:00Z')}
                    onRetry={() => setAutosave('saving')}
                  />
                </Showcase>
                <div
                  className="flex flex-wrap gap-1.5"
                  role="group"
                  aria-label={t('dev_gallery.autosave.state')}
                >
                  {AUTOSAVE_STATES.map((state) => (
                    <Button
                      key={state}
                      size="xs"
                      variant={autosave === state ? 'default' : 'outline'}
                      aria-pressed={autosave === state}
                      onClick={() => setAutosave(state)}
                    >
                      {t(`dev_gallery.autosave.states.${state}`)}
                    </Button>
                  ))}
                </div>
              </BentoCell>
            </BentoGrid>
          </div>
        </Section>

        {/* Badges and keys */}
        <Section title={t('dev_gallery.sections.badges')}>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge>{t('dev_gallery.badges.default')}</Badge>
              <Badge variant="secondary">{t('dev_gallery.badges.secondary')}</Badge>
              <Badge variant="outline">{t('dev_gallery.badges.outline')}</Badge>
              <Badge variant="soft">{t('dev_gallery.badges.soft')}</Badge>
              <Badge variant="success">
                <Icon name="success" />
                {t('dev_gallery.badges.success')}
              </Badge>
              <Badge variant="warning">
                <Icon name="warning" />
                {t('dev_gallery.badges.warning')}
              </Badge>
              <Badge variant="info">{t('dev_gallery.badges.info')}</Badge>
              <Badge variant="destructive-soft">{t('dev_gallery.badges.destructive')}</Badge>
              <Badge variant="new">
                <Icon name="sparkles" />
                {t('dev_gallery.badges.new')}
              </Badge>
              <Badge size="count" aria-label={t('dev_gallery.badges.count_label')}>
                3
              </Badge>
            </div>
            <ul className="grid gap-2 text-sm">
              <li className="flex items-center justify-between gap-3">
                {t('dev_gallery.shortcuts.save')} <Shortcut keys="Mod+S" />
              </li>
              <li className="flex items-center justify-between gap-3">
                {t('dev_gallery.shortcuts.search')} <Shortcut keys="Mod+K" />
              </li>
              <li className="flex items-center justify-between gap-3">
                {t('dev_gallery.shortcuts.help')} <Kbd>?</Kbd>
              </li>
            </ul>
          </div>
        </Section>

        {/* Floating layers */}
        <Section title={t('dev_gallery.sections.floating')}>
          <div className="flex flex-wrap items-center gap-3">
            <Hint
              label={
                <>
                  {t('dev_gallery.floating.tooltip_trigger')} <Shortcut keys="Mod+P" />
                </>
              }
            >
              <Button
                variant="outline"
                size="icon"
                aria-label={t('dev_gallery.floating.tooltip_trigger')}
              >
                <Icon name="external" />
              </Button>
            </Hint>

            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline">
                  <Icon name="list" />
                  {t('dev_gallery.floating.popover_trigger')}
                </Button>
              </PopoverTrigger>
              <PopoverContent align="start">
                <PopoverHeader>
                  <PopoverTitle>{t('dev_gallery.floating.popover_title')}</PopoverTitle>
                  <PopoverDescription>{t('dev_gallery.floating.popover_body')}</PopoverDescription>
                </PopoverHeader>
                <div className="grid gap-3">
                  {['4A', '4B', '5A'].map((item) => (
                    <label
                      key={item}
                      className="flex min-h-11 items-center gap-3 text-sm md:min-h-8"
                    >
                      <Checkbox defaultChecked={item === '4A'} />
                      {t('dev_gallery.structure.class_item', { name: item })}
                    </label>
                  ))}
                  <Button size="sm">{t('dev_gallery.floating.popover_apply')}</Button>
                </div>
              </PopoverContent>
            </Popover>

            <HoverPreview
              trigger={
                <a
                  href="#profil"
                  className="font-semibold text-primary underline-offset-4 hover:underline"
                >
                  {t('dev_gallery.floating.hover_trigger')}
                </a>
              }
              touchTrigger={
                <button type="button" className="min-h-11 font-semibold text-primary">
                  {t('dev_gallery.floating.hover_trigger')}
                </button>
              }
            >
              <div className="flex gap-3">
                <Avatar size="lg">
                  <AvatarFallback>
                    {initials(t('dev_gallery.floating.hover_trigger'))}
                  </AvatarFallback>
                </Avatar>
                <div className="grid gap-0.5 text-sm">
                  <p className="font-bold">{t('dev_gallery.floating.hover_trigger')}</p>
                  <p className="text-muted-foreground">{t('dev_gallery.floating.hover_role')}</p>
                  <p className="text-muted-foreground">{t('dev_gallery.floating.hover_school')}</p>
                  <a href="#profil" className="mt-1 font-semibold text-primary">
                    {t('dev_gallery.floating.hover_open')}
                  </a>
                </div>
              </div>
            </HoverPreview>

            <Sheet>
              <SheetTrigger asChild>
                <Button variant="secondary">{t('dev_gallery.floating.sheet_trigger')}</Button>
              </SheetTrigger>
              <SheetContent closeLabel={t('common.actions.close')}>
                <SheetHeader>
                  <SheetTitle>{t('dev_gallery.floating.sheet_title')}</SheetTitle>
                  <SheetDescription>{t('dev_gallery.floating.sheet_body')}</SheetDescription>
                </SheetHeader>
                <SheetBody>
                  <Stepper steps={steps} current={2} orientation="vertical" showCount={false} />
                </SheetBody>
                <SheetFooter>
                  <Button>{t('common.actions.save')}</Button>
                </SheetFooter>
              </SheetContent>
            </Sheet>

            <ContextMenu>
              <ContextMenuTrigger className="flex min-h-24 w-full items-center justify-center rounded-xl border border-dashed text-sm text-muted-foreground sm:w-72">
                {t('dev_gallery.floating.context_area')}
              </ContextMenuTrigger>
              <ContextMenuContent>
                <ContextMenuItem>
                  <Icon name="eye" />
                  {t('dev_gallery.floating.context_open')}
                  <ContextMenuShortcut>↵</ContextMenuShortcut>
                </ContextMenuItem>
                <ContextMenuItem>
                  <Icon name="add" />
                  {t('dev_gallery.floating.context_duplicate')}
                </ContextMenuItem>
                <ContextMenuSub>
                  <ContextMenuSubTrigger>
                    <Icon name="inbox" />
                    {t('dev_gallery.floating.context_move')}
                  </ContextMenuSubTrigger>
                  <ContextMenuSubContent>
                    <ContextMenuItem>{t('dev_gallery.floating.context_folder_1')}</ContextMenuItem>
                    <ContextMenuItem>{t('dev_gallery.floating.context_folder_2')}</ContextMenuItem>
                  </ContextMenuSubContent>
                </ContextMenuSub>
                <ContextMenuSeparator />
                <ContextMenuItem variant="destructive">
                  <Icon name="delete" />
                  {t('dev_gallery.floating.context_archive')}
                </ContextMenuItem>
              </ContextMenuContent>
            </ContextMenu>
          </div>
        </Section>

        {/* Forms */}
        <Section title={t('dev_gallery.sections.forms')}>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <FormField
              label={t('dev_gallery.fields.name')}
              hint={t('dev_gallery.fields.name_hint')}
            >
              {(field) => (
                <Input {...field} value={name} onChange={(event) => setName(event.target.value)} />
              )}
            </FormField>
            <FormField
              label={t('dev_gallery.fields.name')}
              error={t('dev_gallery.fields.invalid_hint')}
            >
              {(field) => <Input {...field} defaultValue="" />}
            </FormField>
            <FormField label={t('dev_gallery.fields.nik')} hint={t('dev_gallery.fields.nik_hint')}>
              {(field) => <MaskedInput {...field} mask="nik" value={nik} onValueChange={setNik} />}
            </FormField>
            <FormField
              label={t('dev_gallery.fields.phone')}
              hint={t('dev_gallery.fields.phone_hint')}
            >
              {(field) => <PhoneInput {...field} value={phone} onValueChange={setPhone} />}
            </FormField>
            <FormField label={t('dev_gallery.fields.time')}>
              {(field) => (
                <MaskedInput {...field} mask="time" value={time} onValueChange={setTime} />
              )}
            </FormField>
            <FormField label={t('dev_gallery.fields.class')}>
              {(field) => (
                <Select defaultValue="4a">
                  <SelectTrigger {...field}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectLabel>{t('dev_gallery.fields.class_group')}</SelectLabel>
                      {['3a', '3b', '4a', '4b'].map((item) => (
                        <SelectItem key={item} value={item}>
                          {t('dev_gallery.structure.class_item', { name: item.toUpperCase() })}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              )}
            </FormField>
            <FormField
              label={t('dev_gallery.fields.note')}
              hint={t('dev_gallery.fields.note_hint')}
              className="md:col-span-2"
            >
              {(field) => (
                <Textarea
                  {...field}
                  maxLength={200}
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                />
              )}
            </FormField>
          </div>
        </Section>

        {/* Choices */}
        <Section title={t('dev_gallery.sections.choices')}>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <FormField label={t('dev_gallery.fields.subject')}>
              {(field) => (
                <Combobox
                  {...field}
                  label={t('dev_gallery.fields.subject')}
                  options={SUBJECTS}
                  value={subject}
                  onValueChange={(value) => setSubject(value)}
                  clearable
                />
              )}
            </FormField>
            <FormField label={t('dev_gallery.fields.subjects')}>
              {(field) => (
                <MultiSelect
                  {...field}
                  label={t('dev_gallery.fields.subjects')}
                  options={SUBJECTS}
                  value={subjects}
                  onValueChange={setSubjects}
                />
              )}
            </FormField>
            <FormField label={t('dev_gallery.fields.school')}>
              {(field) => (
                <Autocomplete
                  {...field}
                  options={SCHOOLS}
                  value={schoolText}
                  onValueChange={setSchoolText}
                  placeholder={t('dev_gallery.fields.school_search')}
                />
              )}
            </FormField>
            <FormField label={t('dev_gallery.fields.region')}>
              {(field) => (
                <Combobox
                  {...field}
                  label={t('dev_gallery.fields.region')}
                  options={DISTRICTS}
                  value={null}
                  onValueChange={() => undefined}
                />
              )}
            </FormField>

            <div className="grid content-start gap-4">
              <label className="flex items-start gap-3 text-sm">
                <Checkbox checked={agree} onCheckedChange={(value) => setAgree(value === true)} />
                {t('dev_gallery.choices.agree')}
              </label>
              <label className="flex items-start gap-3 text-sm">
                <Checkbox checked="indeterminate" />
                {t('dev_gallery.choices.select_all')}
              </label>
              <div className="flex items-start justify-between gap-4">
                <label htmlFor="gallery-notify" className="grid gap-0.5 text-sm">
                  <span className="font-semibold">{t('dev_gallery.choices.notify')}</span>
                  <span className="text-muted-foreground">
                    {t('dev_gallery.choices.notify_hint')}
                  </span>
                </label>
                <Switch id="gallery-notify" checked={notify} onCheckedChange={setNotify} />
              </div>
              <fieldset className="grid gap-3">
                <legend className="mb-2 text-sm font-semibold">
                  {t('dev_gallery.choices.size_legend')}
                </legend>
                <RadioGroup defaultValue="a4" className="flex flex-wrap gap-6">
                  {(['a4', 'f4'] as const).map((size) => (
                    <label key={size} className="flex items-center gap-3 text-sm">
                      <RadioGroupItem value={size} />
                      {t(`common.paper_sizes.${size}`)}
                    </label>
                  ))}
                </RadioGroup>
              </fieldset>
            </div>
            <fieldset>
              <legend className="mb-2 text-sm font-semibold">
                {t('dev_gallery.choices.mode_legend')}
              </legend>
              <RadioGroup defaultValue="quick">
                <RadioCard
                  value="quick"
                  icon="sparkles"
                  title={t('dev_gallery.choices.mode_quick')}
                  hint={t('dev_gallery.choices.mode_quick_hint')}
                />
                <RadioCard
                  value="full"
                  icon="proposals"
                  title={t('dev_gallery.choices.mode_full')}
                  hint={t('dev_gallery.choices.mode_full_hint')}
                />
              </RadioGroup>
            </fieldset>
          </div>
        </Section>

        {/* Dates */}
        <Section title={t('dev_gallery.sections.dates')}>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <FormField label={t('dev_gallery.dates.date')}>
              {(field) => (
                <DatePicker
                  {...field}
                  label={t('dev_gallery.dates.date')}
                  value={date}
                  onValueChange={setDate}
                />
              )}
            </FormField>
            <FormField label={t('dev_gallery.dates.range')}>
              {(field) => (
                <DateRangePicker
                  {...field}
                  label={t('dev_gallery.dates.range')}
                  value={range}
                  onValueChange={setRange}
                />
              )}
            </FormField>
          </div>
        </Section>

        {/* Navigation */}
        <Section title={t('dev_gallery.sections.navigation')}>
          <div className="grid gap-8">
            <Breadcrumbs
              items={[
                { label: t('dev_gallery.navigation.crumb_home'), href: '/', icon: 'home' },
                { label: t('dev_gallery.navigation.crumb_school'), href: '/komponen' },
                { label: t('dev_gallery.navigation.crumb_classes'), href: '/komponen' },
                { label: t('dev_gallery.navigation.crumb_class'), href: '/komponen' },
                { label: t('dev_gallery.navigation.crumb_pupils') },
              ]}
            />
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <Tabs defaultValue="overview">
                <TabsList>
                  <TabsTrigger value="overview">
                    {t('dev_gallery.navigation.tab_overview')}
                  </TabsTrigger>
                  <TabsTrigger value="pupils">{t('dev_gallery.navigation.tab_pupils')}</TabsTrigger>
                  <TabsTrigger value="schedule">
                    {t('dev_gallery.navigation.tab_schedule')}
                  </TabsTrigger>
                </TabsList>
                <TabsContent value="overview" className="text-sm">
                  {t('dev_gallery.navigation.tab_overview_body')}
                </TabsContent>
                <TabsContent value="pupils" className="text-sm">
                  {t('dev_gallery.navigation.tab_pupils_body')}
                </TabsContent>
                <TabsContent value="schedule" className="text-sm">
                  {t('dev_gallery.navigation.tab_schedule_body')}
                </TabsContent>
              </Tabs>
              <Tabs defaultValue="pupils" variant="line">
                <TabsList>
                  <TabsTrigger value="overview">
                    {t('dev_gallery.navigation.tab_overview')}
                  </TabsTrigger>
                  <TabsTrigger value="pupils">{t('dev_gallery.navigation.tab_pupils')}</TabsTrigger>
                  <TabsTrigger value="schedule">
                    {t('dev_gallery.navigation.tab_schedule')}
                  </TabsTrigger>
                </TabsList>
                <TabsContent value="overview" className="text-sm">
                  {t('dev_gallery.navigation.tab_overview_body')}
                </TabsContent>
                <TabsContent value="pupils" className="text-sm">
                  {t('dev_gallery.navigation.tab_pupils_body')}
                </TabsContent>
                <TabsContent value="schedule" className="text-sm">
                  {t('dev_gallery.navigation.tab_schedule_body')}
                </TabsContent>
              </Tabs>
            </div>
            <div className="grid gap-4">
              <Stepper
                steps={steps}
                current={step}
                onStepClick={setStep}
                label={t('dev_gallery.navigation.stepper_label')}
              />
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  disabled={step === 0}
                  onClick={() => setStep((current) => Math.max(current - 1, 0))}
                >
                  {t('dev_gallery.navigation.previous')}
                </Button>
                <Button
                  disabled={step === steps.length - 1}
                  onClick={() => setStep((current) => Math.min(current + 1, steps.length - 1))}
                >
                  {t('dev_gallery.navigation.next')}
                </Button>
              </div>
            </div>
          </div>
        </Section>

        {/* Structure */}
        <Section title={t('dev_gallery.sections.structure')}>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <Accordion type="single" collapsible defaultValue="faq-1" variant="card">
              <AccordionItem value="faq-1">
                <AccordionTrigger>{t('dev_gallery.structure.faq_1')}</AccordionTrigger>
                <AccordionContent>{t('dev_gallery.structure.faq_1_body')}</AccordionContent>
              </AccordionItem>
              <AccordionItem value="faq-2">
                <AccordionTrigger>{t('dev_gallery.structure.faq_2')}</AccordionTrigger>
                <AccordionContent>{t('dev_gallery.structure.faq_2_body')}</AccordionContent>
              </AccordionItem>
            </Accordion>

            <div className="grid content-start gap-4">
              <Collapsible open={showMore} onOpenChange={setShowMore}>
                <CollapsibleTrigger asChild>
                  <Button variant="ghost" className="-ms-3">
                    <Icon name={showMore ? 'chevron-up' : 'chevron-down'} />
                    {showMore ? t('dev_gallery.structure.less') : t('dev_gallery.structure.more')}
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <p className="pt-2 text-sm text-muted-foreground">
                    {t('dev_gallery.structure.classes')}
                  </p>
                </CollapsibleContent>
              </Collapsible>
              <Separator label={t('dev_gallery.structure.or')} />
              <div className="flex items-center gap-3">
                <AvatarGroup max={3} total={7} moreLabel={t('dev_gallery.structure.avatars_more')}>
                  {TEACHERS.map((teacher) => (
                    <Avatar key={teacher} aria-label={teacher}>
                      <AvatarFallback>{initials(teacher)}</AvatarFallback>
                    </Avatar>
                  ))}
                </AvatarGroup>
                <span className="text-sm text-muted-foreground">
                  {t('dev_gallery.structure.avatars')}
                </span>
              </div>
              <ScrollArea
                className="h-32 rounded-lg border"
                focusable
                aria-label={t('dev_gallery.structure.scroll_label')}
              >
                <ul className="divide-y text-sm">
                  {['1A', '1B', '2A', '2B', '3A', '3B', '4A', '4B', '5A', '6A'].map((item) => (
                    <li key={item} className="px-3 py-2">
                      {t('dev_gallery.structure.class_item', { name: item })}
                    </li>
                  ))}
                </ul>
              </ScrollArea>
            </div>

            <div className="h-56 overflow-hidden rounded-xl border lg:col-span-2">
              <ResizablePanelGroup defaultSizes={[35, 65]} minSizes={[25, 35]}>
                <ResizablePanel className="p-4">
                  <p className="font-semibold">{t('dev_gallery.structure.list_pane')}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {t('dev_gallery.structure.pane_hint')}
                  </p>
                </ResizablePanel>
                <ResizableHandle />
                <ResizablePanel className="bg-muted/40 p-4">
                  <p className="font-semibold">{t('dev_gallery.structure.detail_pane')}</p>
                </ResizablePanel>
              </ResizablePanelGroup>
            </div>
          </div>
        </Section>

        {/* Feedback */}
        <Section title={t('dev_gallery.sections.feedback')}>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="grid content-start gap-3">
              <Alert variant="info">
                <AlertTitle>{t('dev_gallery.feedback.info_title')}</AlertTitle>
                <AlertDescription>{t('dev_gallery.feedback.info_body')}</AlertDescription>
              </Alert>
              <Alert variant="success">
                <AlertTitle>{t('dev_gallery.feedback.success_title')}</AlertTitle>
                <AlertDescription>{t('dev_gallery.feedback.success_body')}</AlertDescription>
              </Alert>
              <Alert variant="warning">
                <AlertTitle>{t('dev_gallery.feedback.warning_title')}</AlertTitle>
                <AlertDescription>{t('dev_gallery.feedback.warning_body')}</AlertDescription>
              </Alert>
              <Alert variant="destructive">
                <AlertTitle>{t('dev_gallery.feedback.destructive_title')}</AlertTitle>
                <AlertDescription>{t('dev_gallery.feedback.destructive_body')}</AlertDescription>
                <AlertActions>
                  <Button size="sm" variant="outline">
                    {t('dev_gallery.feedback.retry')}
                  </Button>
                </AlertActions>
              </Alert>
            </div>
            <div className="grid content-start gap-6">
              <div className="grid gap-2">
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="font-semibold">{t('dev_gallery.feedback.progress_label')}</span>
                  <span className="text-muted-foreground">
                    {t('dev_gallery.feedback.progress_value')}
                  </span>
                </div>
                <Progress
                  value={48}
                  max={120}
                  aria-label={t('dev_gallery.feedback.progress_label')}
                />
              </div>
              <Progress
                value={100}
                tone="success"
                size="sm"
                aria-label={t('dev_gallery.stats.journals')}
              />
              <div className="flex flex-wrap items-center gap-4">
                <CircularProgress
                  value={92}
                  size={80}
                  tone="success"
                  label="92 %"
                  aria-label={t('dev_gallery.feedback.ring_label')}
                />
                <CircularProgress
                  value={35}
                  size={56}
                  strokeWidth={5}
                  tone="warning"
                  label="35"
                  aria-label={t('dev_gallery.feedback.progress_label')}
                />
                <span className="text-sm text-muted-foreground">
                  {t('dev_gallery.feedback.ring_label')}
                </span>
              </div>
            </div>
          </div>
        </Section>
      </div>
    </TooltipProvider>
  )
}
