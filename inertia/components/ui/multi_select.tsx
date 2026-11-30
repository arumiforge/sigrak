import * as React from 'react'
import { Icon } from '~/components/icon'
import { OptionListbox, optionId, useOptionNavigation } from '~/components/ui/option_list'
import { Popover, PopoverAnchor, PopoverContent, PopoverTrigger } from '~/components/ui/popover'
import { useT } from '~/lib/i18n'
import { filterOptions, type Option } from '~/lib/option_filter'
import { cn } from '~/lib/utils'

/**
 * Multi-select: several choices from a list with search (design system,
 * Forms: curriculum pickers, classes, regions). Look of studio
 * `ui/multi-select.tsx` (`radix`, D-494; built there on cmdk): the
 * chosen items as removable chips in the field, a search field and a
 * checkbox list in a popover, a "Kosongkan" action. Behaviour on Radix
 * Popover and the shared listbox (`option_list.tsx`): the list stays open
 * while picking; each chip's remove button has its own name ("Hapus
 * Matematika"); with `maxVisible` the rest collapse into "+3 lainnya".
 *
 * With `name` each value is posted as `name[]`.
 */
type MultiSelectProps<T extends Option> = {
  'options': readonly T[]
  'value': readonly string[]
  'onValueChange': (value: string[]) => void
  'placeholder'?: string
  'searchPlaceholder'?: string
  'emptyText'?: string
  /** Accessible name of the list (the field's label). */
  'label'?: string
  /** Chips shown before "+n lainnya". */
  'maxVisible'?: number
  'name'?: string
  'id'?: string
  'disabled'?: boolean
  'className'?: string
  'aria-invalid'?: boolean | 'true' | 'false'
  'aria-describedby'?: string
}

function MultiSelect<T extends Option>({
  options,
  value,
  onValueChange,
  placeholder,
  searchPlaceholder,
  emptyText,
  label,
  maxVisible = 3,
  name,
  id,
  disabled,
  className,
  ...aria
}: MultiSelectProps<T>) {
  const t = useT()
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState('')
  const listId = React.useId()
  const selected = new Set(value)
  const matches = filterOptions(options, query)
  const chosen = options.filter((option) => selected.has(option.value))
  const visible = chosen.slice(0, maxVisible)
  const hidden = chosen.length - visible.length

  function toggle(option: T) {
    onValueChange(
      selected.has(option.value)
        ? value.filter((item) => item !== option.value)
        : [...value, option.value]
    )
  }

  const navigation = useOptionNavigation(matches, toggle)

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) setQuery('')
      }}
    >
      <PopoverAnchor asChild>
        <div
          data-slot="multi-select"
          data-disabled={disabled || undefined}
          className={cn(
            'flex min-h-11 w-full flex-wrap items-center gap-1.5 rounded-md border border-input bg-card py-1 ps-1.5 pe-1 shadow-xs transition-colors',
            'hover:border-foreground/70 has-[:focus-visible]:border-ring has-[[aria-invalid=true]]:border-destructive',
            'data-[disabled]:pointer-events-none data-[disabled]:bg-muted data-[disabled]:opacity-70',
            className
          )}
        >
          {visible.map((option) => (
            <span
              key={option.value}
              className="inline-flex min-h-8 items-center gap-0.5 rounded-full bg-accent ps-2.5 text-xs font-semibold text-accent-foreground"
            >
              {option.label}
              <button
                type="button"
                disabled={disabled}
                onClick={() => toggle(option)}
                aria-label={t('common.components.remove_item', { label: option.label })}
                className="relative inline-flex size-7 items-center justify-center rounded-full hover:bg-primary/15 after:absolute after:-inset-2"
              >
                <Icon name="close" size={14} />
              </button>
            </span>
          ))}
          {hidden > 0 && (
            <span className="px-1 text-xs font-semibold text-muted-foreground">
              {t('common.components.more_items', { count: hidden })}
            </span>
          )}
          <PopoverTrigger asChild>
            <button
              type="button"
              id={id}
              disabled={disabled}
              className="flex min-h-9 min-w-24 flex-1 items-center justify-between gap-2 rounded-md px-1.5 text-start text-base text-muted-foreground"
              {...aria}
            >
              <span className="min-w-0 truncate">
                {chosen.length > 0
                  ? t('common.components.selected_count', { count: chosen.length })
                  : (placeholder ?? t('common.components.select_placeholder'))}
              </span>
              <Icon name="unfold" size={18} />
            </button>
          </PopoverTrigger>
        </div>
      </PopoverAnchor>
      <PopoverContent
        align="start"
        className="w-(--radix-popover-trigger-width) min-w-64 overflow-hidden p-0"
      >
        <div className="flex items-center gap-2 border-b px-3">
          <Icon name="search" size={18} className="text-muted-foreground" />
          <input
            role="combobox"
            aria-expanded
            aria-controls={listId}
            aria-autocomplete="list"
            aria-label={label ?? searchPlaceholder ?? t('common.components.search_placeholder')}
            aria-activedescendant={
              navigation.activeIndex >= 0 ? optionId(listId, navigation.activeIndex) : undefined
            }
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              navigation.setActiveIndex(-1)
            }}
            onKeyDown={navigation.onKeyDown}
            placeholder={searchPlaceholder ?? t('common.components.search_placeholder')}
            className="h-11 w-full bg-transparent text-base outline-none placeholder:text-muted-foreground"
          />
        </div>
        <OptionListbox
          id={listId}
          label={label}
          multiple
          options={matches}
          selected={selected}
          activeIndex={navigation.activeIndex}
          onActiveIndexChange={navigation.setActiveIndex}
          onPick={toggle}
          emptyText={emptyText ?? t('common.components.no_match')}
        />
        {chosen.length > 0 && (
          <div className="flex items-center justify-between gap-2 border-t p-1.5 ps-3">
            <span className="text-xs text-muted-foreground">
              {t('common.components.selected_count', { count: chosen.length })}
            </span>
            <button
              type="button"
              onClick={() => onValueChange([])}
              className="min-h-11 rounded-md px-3 text-sm font-semibold text-primary hover:bg-accent md:min-h-9"
            >
              {t('common.components.clear')}
            </button>
          </div>
        )}
      </PopoverContent>
      {name &&
        value.map((item) => <input key={item} type="hidden" name={`${name}[]`} value={item} />)}
    </Popover>
  )
}

export { MultiSelect, type MultiSelectProps }
