import * as React from 'react'
import { Icon } from '~/components/icon'
import { controlClass } from '~/components/ui/input'
import { OptionListbox, optionId, useOptionNavigation } from '~/components/ui/option_list'
import { Popover, PopoverContent, PopoverTrigger } from '~/components/ui/popover'
import { useT } from '~/lib/i18n'
import { filterOptions, type Option } from '~/lib/option_filter'
import { cn } from '~/lib/utils'

/**
 * Combobox: one choice from a long list with search (design system,
 * Forms: curriculum pickers, schools, regions). Look of studio
 * `components/combobox/combobox-NN.tsx` (`radix`, D-494): a trigger like
 * every input, a popover with a search field on top and the list under
 * it, a tick on the chosen item, "Tidak ada yang cocok…" when nothing
 * matches. Behaviour: the WAI-ARIA combobox pattern on Radix Popover
 * (`option_list.tsx`); the search ignores case and accents and finds
 * extra `keywords`.
 *
 * With `name` it also renders a hidden input, so a plain `<form>` or
 * Inertia `<Form>` posts the value.
 */
type ComboboxProps<T extends Option> = {
  'options': readonly T[]
  'value': string | null
  'onValueChange': (value: string | null, option: T | null) => void
  'placeholder'?: string
  'searchPlaceholder'?: string
  'emptyText'?: string
  /** Accessible name of the list (the field's label). */
  'label'?: string
  /** Offer "Kosongkan pilihan" at the bottom when something is chosen. */
  'clearable'?: boolean
  'name'?: string
  'id'?: string
  'disabled'?: boolean
  'className'?: string
  'aria-invalid'?: boolean | 'true' | 'false'
  'aria-describedby'?: string
}

function Combobox<T extends Option>({
  options,
  value,
  onValueChange,
  placeholder,
  searchPlaceholder,
  emptyText,
  label,
  clearable = false,
  name,
  id,
  disabled,
  className,
  ...aria
}: ComboboxProps<T>) {
  const t = useT()
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState('')
  const listId = React.useId()
  const matches = filterOptions(options, query)
  const chosen = options.find((option) => option.value === value) ?? null

  function pick(option: T) {
    onValueChange(option.value, option)
    setOpen(false)
    setQuery('')
  }

  const navigation = useOptionNavigation(matches, pick)

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) setQuery('')
      }}
    >
      <PopoverTrigger asChild>
        <button
          type="button"
          id={id}
          disabled={disabled}
          data-slot="combobox-trigger"
          aria-haspopup="dialog"
          className={cn(
            controlClass,
            'flex h-11 items-center justify-between gap-2 text-start',
            !chosen && 'text-muted-foreground',
            className
          )}
          {...aria}
        >
          <span className="min-w-0 truncate">
            {chosen?.label ?? placeholder ?? t('common.components.select_placeholder')}
          </span>
          <Icon name="unfold" size={18} className="text-muted-foreground" />
        </button>
      </PopoverTrigger>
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
          options={matches}
          selected={new Set(value ? [value] : [])}
          activeIndex={navigation.activeIndex}
          onActiveIndexChange={navigation.setActiveIndex}
          onPick={pick}
          emptyText={emptyText ?? t('common.components.no_match')}
        />
        {clearable && chosen && (
          <div className="border-t p-1.5">
            <button
              type="button"
              onClick={() => {
                onValueChange(null, null)
                setOpen(false)
              }}
              className="flex min-h-11 w-full items-center gap-2 rounded-md px-2.5 text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground md:min-h-9"
            >
              <Icon name="close" size={16} />
              {t('common.components.clear_selection')}
            </button>
          </div>
        )}
      </PopoverContent>
      {name && <input type="hidden" name={name} value={value ?? ''} />}
    </Popover>
  )
}

export { Combobox, type ComboboxProps }
