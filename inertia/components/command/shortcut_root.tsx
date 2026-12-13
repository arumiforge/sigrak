import { useEffect } from 'react'
import { router, usePage } from '@inertiajs/react'
import {
  closeCommandLayer,
  isCommandLayerOpen,
  openPalette,
  openShortcutSheet,
  useCommandLayer,
} from '~/lib/command_ui'
import type { NavItem } from '~/lib/navigation'
import { extraNavTargets, isNavArea, navShortcut } from '~/lib/nav_shortcuts'
import { usePreferences } from '~/lib/preferences'
import { handleKeydown, useShortcuts, type ShortcutDef } from '~/lib/shortcuts'

/** The query parameter a "Buat …" link carries to open the page's create action. */
export const CREATE_PARAM = 'aksi'
const CREATE_VALUE = 'buat'

const visible = (element: Element) =>
  element instanceof HTMLElement && element.getClientRects().length > 0

const FIELD =
  'input:not([type="hidden"]):not(:disabled),select:not(:disabled),textarea:not(:disabled)'

/** The first visible `[data-page-…]` control of the page. */
function pageControl(attribute: 'data-page-search' | 'data-page-create') {
  return [...document.querySelectorAll(`[${attribute}]`)].find(
    (element) => visible(element) && !(element as HTMLButtonElement).disabled
  ) as HTMLElement | undefined
}

/**
 * The page's main create action: a button or link is clicked; a form
 * field, or a form or section around an inline "add" form, gets focus
 * on its first field.
 */
export function runPageCreate(): boolean {
  const control = pageControl('data-page-create')
  if (!control) return false
  if (control.matches('button,a,[role="button"]')) {
    control.click()
    return true
  }
  const field = control.matches(FIELD)
    ? control
    : ([...control.querySelectorAll(FIELD)].find(visible) as HTMLElement | undefined)
  if (!field) return false
  field.scrollIntoView({ block: 'center' })
  field.focus()
  return true
}

function focusPageSearch(): boolean {
  const control = pageControl('data-page-search')
  if (!control) return false
  control.focus()
  if (control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement) {
    control.select()
  }
  return true
}

/**
 * Opens the create action when the URL asks for it (`?aksi=buat`, from
 * a "Buat …" command), then drops the parameter without a new visit so
 * a reload or Back does not open it again. Waits a few frames for the
 * page to render.
 */
let takenFrom = ''

function takeCreateParam() {
  const url = new URL(window.location.href)
  // The mount and the first `navigate` can both see the same URL.
  if (url.searchParams.get(CREATE_PARAM) !== CREATE_VALUE || takenFrom === url.href) return
  takenFrom = url.href
  url.searchParams.delete(CREATE_PARAM)
  router.replace({
    url: `${url.pathname}${url.search}${url.hash}`,
    preserveScroll: true,
    preserveState: true,
  })
  let frames = 0
  const attempt = () => {
    if (runPageCreate() || ++frames > 20) return
    requestAnimationFrame(attempt)
  }
  requestAnimationFrame(attempt)
}

/**
 * The global shortcuts and the one `keydown` listener (UX-04): Mod+K
 * palette, `?` sheet, `/` page search, `C` page create and the `G`
 * sequences of the menus in `items` (plus Kabar and Akun). Mounted once
 * by the shell; renders nothing. Esc stays with the Radix layers.
 */
export function ShortcutRoot({ items }: { items: NavItem[] }) {
  const { display, area, navigation: navSettings } = usePage().props
  const sequenceMs = Math.round(usePreferences().shortcutSequenceSeconds * 1000)
  const singleKeyEnabled = display?.keyboardShortcuts !== false
  const layer = useCommandLayer()

  const general: ShortcutDef[] = [
    {
      id: 'palette',
      keys: 'Mod+K',
      label: 'common.shortcuts.palette',
      group: 'general',
      allowInFields: true,
      // Closes the palette when it is open; from the sheet it opens the palette.
      run: () => (layer.open === 'palette' ? closeCommandLayer() : openPalette()),
    },
    {
      id: 'sheet',
      keys: '?',
      label: 'common.shortcuts.sheet',
      group: 'general',
      run: () => openShortcutSheet(),
    },
    {
      id: 'page-search',
      keys: '/',
      label: 'common.shortcuts.page_search',
      group: 'general',
      run: () => {
        focusPageSearch()
      },
    },
    {
      id: 'page-create',
      keys: 'C',
      label: 'common.shortcuts.page_create',
      group: 'general',
      run: () => {
        runPageCreate()
      },
    },
  ]

  const navArea = isNavArea(area) ? area : null
  const targets = navArea ? [...items, ...extraNavTargets(navArea)] : []
  const seen = new Set<string>()
  const navigation: ShortcutDef[] = []
  for (const target of targets) {
    const keys = navArea ? navShortcut(navSettings?.shortcutLetters ?? {}, target.key) : undefined
    if (!keys || seen.has(keys)) continue
    seen.add(keys)
    navigation.push({
      id: `nav-${target.key}`,
      keys,
      label: target.label,
      group: 'navigation',
      run: () => {
        closeCommandLayer()
        router.visit(target.href)
      },
    })
  }

  useShortcuts([...general, ...navigation])

  useEffect(() => {
    const onKeydown = (event: KeyboardEvent) =>
      handleKeydown(event, {
        singleKeyEnabled,
        commandLayerOpen: isCommandLayerOpen(),
        sequenceMs,
      })
    window.addEventListener('keydown', onKeydown)
    return () => window.removeEventListener('keydown', onKeydown)
  }, [singleKeyEnabled, sequenceMs])

  useEffect(() => {
    takeCreateParam()
    return router.on('navigate', () => takeCreateParam())
  }, [])

  return null
}
