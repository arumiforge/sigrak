import * as React from 'react'
import { DayPicker, getDefaultClassNames, type DayButton } from 'react-day-picker'
import { id as indonesian } from 'react-day-picker/locale/id'
import { Icon } from '~/components/icon'
import { buttonVariants } from '~/components/ui/button'
import { cn } from '~/lib/utils'

/**
 * shadcn/studio Pro calendar (`radix`, D-494; studio variants
 * `components/calendar/calendar-NN.tsx`: single, range, several months,
 * month and year dropdowns, disabled days) on react-day-picker 10 with
 * the Indonesian locale: "November 2026", weeks from Senin, Indonesian
 * labels for the buttons and days ("Hari ini, Senin, 30 November 2026").
 * Luxon stays for the app's own date logic; this only draws the picker.
 *
 * Day cells are 44 px on phones and 40 px from 768 px; today is ringed,
 * the chosen day filled, a range shows its ends filled and its middle in
 * the accent tint (shape and fill, not colour alone). Arrow keys, Page
 * Up/Down and Home/End move (react-day-picker). Icons: Hugeicons chevrons.
 */
function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  captionLayout = 'label',
  components,
  ...props
}: React.ComponentProps<typeof DayPicker>) {
  const defaults = getDefaultClassNames()

  return (
    <DayPicker
      locale={indonesian}
      showOutsideDays={showOutsideDays}
      captionLayout={captionLayout}
      className={cn(
        'group/calendar bg-transparent p-3 [--cell-size:2.75rem] md:[--cell-size:2.5rem]',
        className
      )}
      classNames={{
        root: cn('w-fit', defaults.root),
        months: cn('relative flex flex-col gap-4 md:flex-row', defaults.months),
        month: cn('flex w-full flex-col gap-4', defaults.month),
        nav: cn(
          'absolute inset-x-0 top-0 flex w-full items-center justify-between gap-1',
          defaults.nav
        ),
        button_previous: cn(
          buttonVariants({ variant: 'ghost', size: 'icon' }),
          'size-(--cell-size) p-0 select-none aria-disabled:opacity-50',
          defaults.button_previous
        ),
        button_next: cn(
          buttonVariants({ variant: 'ghost', size: 'icon' }),
          'size-(--cell-size) p-0 select-none aria-disabled:opacity-50',
          defaults.button_next
        ),
        month_caption: cn(
          'flex h-(--cell-size) w-full items-center justify-center px-(--cell-size)',
          defaults.month_caption
        ),
        dropdowns: cn(
          'flex h-(--cell-size) w-full items-center justify-center gap-1.5 text-sm font-semibold',
          defaults.dropdowns
        ),
        dropdown_root: cn(
          'relative rounded-md border border-input shadow-xs has-focus-visible:outline-2 has-focus-visible:outline-ring',
          defaults.dropdown_root
        ),
        dropdown: cn('absolute inset-0 bg-popover opacity-0', defaults.dropdown),
        caption_label: cn(
          'font-semibold select-none',
          captionLayout === 'label'
            ? 'text-base'
            : 'flex h-9 items-center gap-1 rounded-md ps-2.5 pe-1.5 text-sm [&>svg]:size-4 [&>svg]:text-muted-foreground',
          defaults.caption_label
        ),
        month_grid: 'w-full border-collapse',
        weekdays: cn('flex', defaults.weekdays),
        weekday: cn(
          'flex-1 rounded-md text-xs font-semibold text-muted-foreground select-none',
          defaults.weekday
        ),
        week: cn('mt-1 flex w-full', defaults.week),
        week_number_header: cn('w-(--cell-size) select-none', defaults.week_number_header),
        week_number: cn('text-xs text-muted-foreground select-none', defaults.week_number),
        day: cn(
          'group/day relative aspect-square h-full w-full p-0 text-center select-none',
          '[&:first-child[data-selected=true]_button]:rounded-s-md [&:last-child[data-selected=true]_button]:rounded-e-md',
          defaults.day
        ),
        range_start: cn('rounded-s-md bg-accent', defaults.range_start),
        range_middle: cn('rounded-none', defaults.range_middle),
        range_end: cn('rounded-e-md bg-accent', defaults.range_end),
        today: cn('rounded-md', defaults.today),
        outside: cn('text-muted-foreground aria-selected:text-muted-foreground', defaults.outside),
        disabled: cn('text-muted-foreground opacity-50', defaults.disabled),
        hidden: cn('invisible', defaults.hidden),
        ...classNames,
      }}
      components={{
        Root: ({ className: rootClass, rootRef, ...rootProps }) => (
          <div data-slot="calendar" ref={rootRef} className={rootClass} {...rootProps} />
        ),
        Chevron: ({ className: chevronClass, orientation }) => (
          <Icon
            name={
              orientation === 'left'
                ? 'chevron-left'
                : orientation === 'right'
                  ? 'chevron-right'
                  : orientation === 'up'
                    ? 'chevron-up'
                    : 'chevron-down'
            }
            size={18}
            className={chevronClass}
          />
        ),
        DayButton: CalendarDayButton,
        WeekNumber: ({ children, ...weekProps }) => (
          <td {...weekProps}>
            <div className="flex size-(--cell-size) items-center justify-center text-center">
              {children}
            </div>
          </td>
        ),
        ...components,
      }}
      {...props}
    />
  )
}

function CalendarDayButton({
  className,
  day,
  modifiers,
  ...props
}: React.ComponentProps<typeof DayButton>) {
  const ref = React.useRef<HTMLButtonElement>(null)
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus()
  }, [modifiers.focused])

  return (
    <button
      ref={ref}
      type="button"
      data-day={day.date.toLocaleDateString('id-ID')}
      data-selected-single={
        modifiers.selected &&
        !modifiers.range_start &&
        !modifiers.range_end &&
        !modifiers.range_middle
      }
      data-range-start={modifiers.range_start}
      data-range-end={modifiers.range_end}
      data-range-middle={modifiers.range_middle}
      data-today={modifiers.today || undefined}
      className={cn(
        'flex aspect-square size-auto w-full min-w-(--cell-size) flex-col items-center justify-center rounded-md text-sm leading-none font-medium tabular-nums transition-colors',
        'hover:bg-accent hover:text-accent-foreground',
        'data-[today]:ring-1 data-[today]:ring-primary data-[today]:ring-inset',
        'data-[selected-single=true]:bg-primary data-[selected-single=true]:font-bold data-[selected-single=true]:text-primary-foreground',
        'data-[range-start=true]:rounded-md data-[range-start=true]:bg-primary data-[range-start=true]:text-primary-foreground',
        'data-[range-end=true]:rounded-md data-[range-end=true]:bg-primary data-[range-end=true]:text-primary-foreground',
        'data-[range-middle=true]:rounded-none data-[range-middle=true]:bg-accent data-[range-middle=true]:text-accent-foreground',
        'group-data-[focused=true]/day:relative group-data-[focused=true]/day:z-10',
        'disabled:pointer-events-none',
        className
      )}
      {...props}
    />
  )
}

export { Calendar, CalendarDayButton }
