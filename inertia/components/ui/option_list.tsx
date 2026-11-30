import * as React from 'react'
import { Icon } from '~/components/icon'
import { nextEnabledIndex, type Option } from '~/lib/option_filter'
import { cn } from '~/lib/utils'

/**
 * The listbox shared by `Combobox`, `MultiSelect` and `Autocomplete`
 * (WAI-ARIA combobox pattern): the text input keeps focus and points at
 * the active option with `aria-activedescendant`; arrows, Home and End
 * move, Enter picks, Esc closes (the popover handles Esc). Rows are
 * 44 px on phones; the chosen ones carry a tick, never colour alone.
 *
 * The studio versions (`ui/multi-select.tsx` on cmdk, `ui/autocomplete.tsx`
 * and the combobox on Base UI) need packages SIGRAK does not add in
 * UX-02; this keeps their look on Radix and plain React.
 */
export function useOptionNavigation<T extends Option>(
  options: readonly T[],
  onPick: (option: T) => void
) {
  const [activeIndex, setActiveIndex] = React.useState(-1)
  const firstEnabled = nextEnabledIndex(options, -1, 1)
  const active = activeIndex >= 0 && activeIndex < options.length ? activeIndex : firstEnabled

  function onKeyDown(event: React.KeyboardEvent) {
    if (options.length === 0) return
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        setActiveIndex(nextEnabledIndex(options, active, 1))
        break
      case 'ArrowUp':
        event.preventDefault()
        setActiveIndex(nextEnabledIndex(options, active, -1))
        break
      case 'Home':
        event.preventDefault()
        setActiveIndex(nextEnabledIndex(options, -1, 1))
        break
      case 'End':
        event.preventDefault()
        setActiveIndex(nextEnabledIndex(options, options.length, -1))
        break
      case 'Enter':
        if (active >= 0 && options[active] && !options[active].disabled) {
          event.preventDefault()
          onPick(options[active])
        }
        break
    }
  }

  return { activeIndex: active, setActiveIndex, onKeyDown }
}

export function optionId(listId: string, index: number) {
  return `${listId}-option-${index}`
}

export function OptionListbox<T extends Option>({
  id,
  options,
  selected,
  activeIndex,
  onActiveIndexChange,
  onPick,
  emptyText,
  multiple = false,
  label,
  className,
}: {
  id: string
  options: readonly T[]
  selected: ReadonlySet<string>
  activeIndex: number
  onActiveIndexChange: (index: number) => void
  onPick: (option: T) => void
  emptyText: string
  multiple?: boolean
  /** Accessible name of the list. */
  label?: string
  className?: string
}) {
  const listRef = React.useRef<HTMLUListElement>(null)

  React.useEffect(() => {
    if (activeIndex < 0) return
    listRef.current
      ?.querySelector(`#${CSS.escape(optionId(id, activeIndex))}`)
      ?.scrollIntoView({ block: 'nearest' })
  }, [activeIndex, id])

  if (options.length === 0) {
    return (
      <p role="status" className="px-3 py-4 text-center text-sm text-muted-foreground">
        {emptyText}
      </p>
    )
  }

  return (
    <ul
      ref={listRef}
      id={id}
      role="listbox"
      aria-label={label}
      aria-multiselectable={multiple || undefined}
      className={cn('max-h-72 overflow-y-auto overscroll-contain p-1.5', className)}
    >
      {options.map((option, index) => {
        const isSelected = selected.has(option.value)
        return (
          <li
            key={option.value}
            id={optionId(id, index)}
            role="option"
            aria-selected={isSelected}
            aria-disabled={option.disabled || undefined}
            data-active={index === activeIndex || undefined}
            onPointerMove={() => !option.disabled && onActiveIndexChange(index)}
            // Keep focus in the text input while picking with the pointer.
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => !option.disabled && onPick(option)}
            className={cn(
              'relative flex min-h-11 cursor-default items-center gap-2.5 rounded-md py-1.5 ps-2.5 pe-9 text-sm select-none md:min-h-9',
              'data-[active]:bg-accent data-[active]:text-accent-foreground',
              'aria-disabled:pointer-events-none aria-disabled:opacity-55'
            )}
          >
            {multiple && (
              <span
                aria-hidden
                className={cn(
                  'flex size-4.5 shrink-0 items-center justify-center rounded-[5px] border border-input',
                  isSelected && 'border-primary bg-primary text-primary-foreground'
                )}
              >
                {isSelected && <Icon name="check" size={14} />}
              </span>
            )}
            <span className="grid min-w-0 gap-0.5">
              <span className="truncate">{option.label}</span>
              {option.description && (
                <span className="truncate text-xs text-muted-foreground">{option.description}</span>
              )}
            </span>
            {!multiple && isSelected && (
              <Icon name="check" size={16} className="absolute end-2.5" />
            )}
          </li>
        )
      })}
    </ul>
  )
}
