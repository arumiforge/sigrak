import type { ComponentType, ReactNode } from 'react'
import AppLayout from '~/layouts/app_layout'
import ConsoleLayout from '~/layouts/console_layout'
import ExamLayout from '~/layouts/exam_layout'
import { guestLayoutFor } from '~/layouts/guest_layouts'

type Layout = ComponentType<{ children: ReactNode }>

/**
 * The persistent layout of every page, by the page's folder (R1-12):
 * one place instead of a `Page.layout` line in each file. Inertia keeps
 * the layout mounted while the visitor moves between pages that share
 * it (D-389). A page that sets its own `layout` still wins. The public,
 * sign-in and error layouts live in guest_layouts.ts (server-rendered).
 */
const layoutsByFolder: [prefix: string, layout: Layout][] = [
  ['exam/', ExamLayout],
  ['admin/', ConsoleLayout],
  ['console/', ConsoleLayout],
]

export function layoutFor(page: string): Layout {
  return (
    guestLayoutFor(page) ??
    layoutsByFolder.find(([prefix]) => page.startsWith(prefix))?.[1] ??
    AppLayout
  )
}
