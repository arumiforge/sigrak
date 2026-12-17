import { usePage } from '@inertiajs/react'
import { consolePropsOf } from '~/lib/console_props'

/**
 * Whether the signed-in staff member may open Persetujuan (shared prop
 * `mayOpenApprovals`, RS-88, D-594): the menu item, the header button,
 * the palette action and every inline "Buka Persetujuan" link follow it.
 * Without it no link shows, and inline copy says the change waits for
 * Pemilik instead.
 */
export function useMayOpenApprovals(): boolean {
  return consolePropsOf(usePage().props as Record<string, unknown>).mayOpenApprovals
}
