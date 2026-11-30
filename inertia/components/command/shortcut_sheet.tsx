import { Fragment } from 'react'
import { Link, usePage } from '@inertiajs/react'
import { Alert, AlertDescription } from '~/components/ui/alert'
import { ResponsiveDialog } from '~/components/patterns/responsive_dialog'
import { Kbd, Shortcut, keyLabel } from '~/components/ui/kbd'
import { closeCommandLayer, useCommandLayer } from '~/lib/command_ui'
import { useT } from '~/lib/i18n'
import type { NavItem } from '~/lib/navigation'
import { isSingleKey, useShortcutList, type ShortcutDef, type ShortcutGroup } from '~/lib/shortcuts'
import { cn } from '~/lib/utils'
import {
  TABLE_SHORTCUT_ROWS,
  useTableShortcutsShown,
} from '~/components/data_table/table_shortcuts'

const GROUPS: ShortcutGroup[] = ['general', 'navigation', 'page']

/** Rows that work everywhere without the registry (Radix layers handle Esc). */
const FIXED_ROWS: Record<ShortcutGroup, { keys: string; label: string }[]> = {
  general: [{ keys: 'Esc', label: 'common.shortcuts.close_layer' }],
  navigation: [],
  page: [],
}

/** "Mod+K" as keys; "G L" as G, then L. */
function Keys({ keys }: { keys: string }) {
  const t = useT()
  const steps = keys.trim().split(/\s+/)
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground">
      {steps.map((step, index) => (
        <Fragment key={`${step}-${index}`}>
          {index > 0 && <span>{t('common.shortcuts.then')}</span>}
          {step.includes('+') && step !== '+' ? (
            <Shortcut keys={step} />
          ) : (
            <Kbd>{keyLabel(step)}</Kbd>
          )}
        </Fragment>
      ))}
    </span>
  )
}

/**
 * Every registered shortcut, grouped (Umum, Pindah halaman, Halaman
 * ini), plus the fixed rows. Used by the `?` sheet and Akun > Tampilan.
 * With the *Pintasan keyboard* switch off, single-key rows are shown
 * as off.
 */
export function ShortcutList({ items, className }: { items?: NavItem[]; className?: string }) {
  const t = useT()
  const { display } = usePage().props
  const singleKeyEnabled = display?.keyboardShortcuts !== false
  const shortcuts = useShortcutList()
  // A data table on the page handles its own row keys (UX-05); list them here.
  const tableRows = useTableShortcutsShown() ? TABLE_SHORTCUT_ROWS : []

  // Menu order for the G rows; the registry order otherwise.
  const order = new Map(items?.map((item, index) => [`nav-${item.key}`, index]))
  const rank = (def: ShortcutDef) => order.get(def.id) ?? Number.MAX_SAFE_INTEGER

  const seen = new Set<string>()
  const unique = shortcuts.filter((def) => !seen.has(def.id) && Boolean(seen.add(def.id)))

  return (
    <div className={cn('space-y-5', className)}>
      {GROUPS.map((group) => {
        const rows = [
          ...unique
            .filter((def) => def.group === group)
            .sort((a, b) => rank(a) - rank(b))
            .map((def) => ({
              id: def.id,
              keys: def.keys,
              label: def.label,
              off: !singleKeyEnabled && isSingleKey(def),
            })),
          ...FIXED_ROWS[group].map((row) => ({ id: row.keys, ...row, off: false })),
          ...(group === 'page'
            ? tableRows.map((row) => ({
                id: `table-${row.keys}`,
                keys: row.keys,
                label: row.label,
                off: !singleKeyEnabled && /^(Shift\+)?[A-Z]$/.test(row.keys),
              }))
            : []),
        ]
        if (rows.length === 0) return null
        return (
          <section key={group} aria-labelledby={`shortcut-group-${group}`}>
            <h3
              id={`shortcut-group-${group}`}
              className="mb-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase"
            >
              {t(`common.shortcuts.groups.${group}`)}
            </h3>
            <ul className="divide-y">
              {rows.map((row) => (
                <li
                  key={row.id}
                  className={cn(
                    'flex min-h-10 items-center justify-between gap-3 py-1.5 text-sm',
                    row.off && 'opacity-60'
                  )}
                >
                  <span className="min-w-0">
                    {t(row.label)}
                    {row.off && <span className="sr-only">{t('common.shortcuts.row_off')}</span>}
                  </span>
                  <Keys keys={row.keys} />
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}

/**
 * The `?` sheet (interaction-patterns.md, Keyboard shortcuts): a dialog
 * on laptops, a bottom sheet on phones. Opens from `?`, the palette's
 * "Pintasan keyboard" and Akun > Tampilan (command_ui). With the switch
 * off, a calm note points to Akun > Tampilan.
 */
export function ShortcutSheet({ items }: { items: NavItem[] }) {
  const t = useT()
  const { open } = useCommandLayer()
  const { display } = usePage().props
  const singleKeyEnabled = display?.keyboardShortcuts !== false

  return (
    <ResponsiveDialog
      open={open === 'shortcuts'}
      onOpenChange={(next) => {
        if (!next) closeCommandLayer()
      }}
      title={t('common.shortcuts.title')}
      description={t('common.shortcuts.intro')}
    >
      {!singleKeyEnabled && (
        <Alert variant="info">
          <AlertDescription>
            <p>{t('common.shortcuts.off_note', { mod: keyLabel('Mod') })}</p>
            <Link
              href="/akun#tampilan"
              onClick={() => closeCommandLayer()}
              className="font-semibold text-primary underline underline-offset-2"
            >
              {t('common.shortcuts.off_link')}
            </Link>
          </AlertDescription>
        </Alert>
      )}
      <ShortcutList items={items} />
    </ResponsiveDialog>
  )
}
