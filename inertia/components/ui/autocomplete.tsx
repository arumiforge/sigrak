import * as React from 'react'
import { Icon } from '~/components/icon'
import { Input } from '~/components/ui/input'
import { OptionListbox, optionId, useOptionNavigation } from '~/components/ui/option_list'
import { Popover, PopoverAnchor, PopoverContent } from '~/components/ui/popover'
import { useT } from '~/lib/i18n'
import { filterOptions, type Option } from '~/lib/option_filter'
import { cn } from '~/lib/utils'

/**
 * Autocomplete: free text with suggestions (studio `ui/autocomplete.tsx`,
 * `radix`, D-494, built there on Base UI). The person may type anything;
 * matching suggestions open under the field once they type, arrows move
 * through them, Enter takes one, Esc closes the list and keeps the text.
 * Unlike `Combobox` the value is the text itself. Pass already-filtered
 * `options` with `filter={false}` when the server searches.
 */
type AutocompleteProps<T extends Option> = Omit<
  React.ComponentProps<'input'>,
  'value' | 'onChange' | 'defaultValue'
> & {
  options: readonly T[]
  value: string
  onValueChange: (value: string) => void
  /** Called when a suggestion is taken (its label is already the value). */
  onOptionSelect?: (option: T) => void
  /** Filter `options` by the text (default) or show them as given. */
  filter?: boolean
  /** Shown before the field, e.g. the search icon. */
  start?: React.ReactNode
}

function Autocomplete<T extends Option>({
  options,
  value,
  onValueChange,
  onOptionSelect,
  filter = true,
  start = <Icon name="search" size={18} />,
  className,
  onKeyDown,
  onFocus,
  ...props
}: AutocompleteProps<T>) {
  const t = useT()
  const [open, setOpen] = React.useState(false)
  const listId = React.useId()
  const suggestions = (filter ? filterOptions(options, value) : [...options]).slice(0, 50)
  const showList = open && value.trim() !== '' && suggestions.length > 0

  function pick(option: T) {
    onValueChange(option.label)
    onOptionSelect?.(option)
    setOpen(false)
  }

  const navigation = useOptionNavigation(suggestions, pick)

  return (
    <Popover open={showList} onOpenChange={setOpen}>
      <PopoverAnchor asChild>
        <div data-slot="autocomplete" className={cn('relative', className)}>
          {start && (
            <span className="pointer-events-none absolute inset-y-0 start-0 flex items-center ps-3 text-muted-foreground">
              {start}
            </span>
          )}
          <Input
            role="combobox"
            aria-expanded={showList}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={
              showList && navigation.activeIndex >= 0
                ? optionId(listId, navigation.activeIndex)
                : undefined
            }
            autoComplete="off"
            value={value}
            onChange={(event) => {
              onValueChange(event.target.value)
              navigation.setActiveIndex(-1)
              setOpen(true)
            }}
            onFocus={(event) => {
              setOpen(true)
              onFocus?.(event)
            }}
            onKeyDown={(event) => {
              if (event.key === 'Escape' && showList) {
                event.preventDefault()
                setOpen(false)
              } else if (showList) {
                navigation.onKeyDown(event)
              } else if (event.key === 'ArrowDown') {
                setOpen(true)
              }
              onKeyDown?.(event)
            }}
            className={cn(start ? 'ps-10' : undefined)}
            {...props}
          />
        </div>
      </PopoverAnchor>
      <PopoverContent
        align="start"
        // Focus stays in the field while the list is open.
        onOpenAutoFocus={(event) => event.preventDefault()}
        onInteractOutside={(event) => {
          if ((event.target as HTMLElement | null)?.closest('[data-slot=autocomplete]')) {
            event.preventDefault()
          }
        }}
        className="w-(--radix-popover-trigger-width) min-w-64 overflow-hidden p-0"
      >
        <OptionListbox
          id={listId}
          label={t('common.components.suggestions')}
          options={suggestions}
          selected={new Set()}
          activeIndex={navigation.activeIndex}
          onActiveIndexChange={navigation.setActiveIndex}
          onPick={pick}
          emptyText={t('common.components.no_match')}
        />
      </PopoverContent>
    </Popover>
  )
}

export { Autocomplete, type AutocompleteProps }
