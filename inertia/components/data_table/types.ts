import type { ReactNode } from 'react'
import type { IconName } from '~/components/icon'
import type { FilterKind, LogicColumn, ViewState } from './table_state'

/**
 * Columns, views and actions of the shared data table (UX-05). Copy is
 * passed in already translated (resources/lang/id); ids are English and
 * stable, since saved views and links refer to them.
 */

export type FilterOption = { value: string; label: string }

export type ColumnFilter = {
  kind: FilterKind
  /** Choices of a `select` (one) or `multi` (several) filter. */
  options?: FilterOption[]
}

export type DataColumn<Row> = LogicColumn<Row> & {
  id: string
  header: string
  cell: (row: Row) => ReactNode
  /** The card title on phones; never hidden; the name rows are announced by. */
  primary?: boolean
  /** Left out of the card on phones (for example a column the title repeats). */
  hideOnCard?: boolean
  align?: 'left' | 'right'
  className?: string
  /** Sorts by `value` (on by default when `value` is given). */
  sortable?: boolean
  filter?: ColumnFilter
  /** Hidden until the person shows it (Kolom menu, saved views). */
  hidden?: boolean
  /** May be hidden (default: every column but the primary one). */
  hideable?: boolean
  /** Width in px; pinned columns always have one (default 200). */
  size?: number
}

/** A view that ships with the page ("Perlu tindak lanjut"). "Semua" is added by the table. */
export type BuiltInView = { id: string; name: string; state: ViewState }

export type BulkAction<Row> = {
  id: string
  label: string
  icon?: IconName
  destructive?: boolean
  /**
   * Asks the server. Resolve when it agreed; reject (with
   * `BulkRefusedError` and the server's words) when it refused.
   */
  run: (rows: Row[]) => Promise<void>
  /**
   * Reversible actions: the rows disappear at once (`hide`) and one
   * toast offers "Urungkan" (`undo`, at least 10 s).
   */
  optimistic?: 'hide'
  undo?: (rows: Row[]) => Promise<void>
  /** Irreversible actions: the tier 4 dialog that names the count. */
  confirm?: {
    title: (count: number) => string
    description?: (count: number) => ReactNode
    confirmLabel: (count: number) => string
  }
  /**
   * The toast after it is done ("3 baris diarsipkan."), with "Urungkan"
   * when `undo` is given. Leave it out when the server's own flash
   * message already says it (one toast per action).
   */
  done?: (count: number) => string
  /** Also runs on `Delete` while rows are selected. */
  deleteKey?: boolean
}

export type RowMenuItem = {
  id: string
  label: string
  icon?: IconName
  destructive?: boolean
  onSelect: () => void
}
