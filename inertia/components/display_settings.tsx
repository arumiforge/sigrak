import { useId, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import type { FormComponentRef } from '@inertiajs/core'
import { Form, usePage } from '@inertiajs/react'
import { Icon, type IconName } from '~/components/icon'
import { Section } from '~/components/section'
import { Button } from '~/components/ui/button'
import { keyLabel } from '~/components/ui/kbd'
import { Switch } from '~/components/ui/switch'
import { openShortcutSheet } from '~/lib/command_ui'
import { useT } from '~/lib/i18n'
import { MOTION_MODES, type MotionMode } from '~/lib/motion'
import { setMotionMode } from '~/lib/motion_preference'
import { cn } from '~/lib/utils'

const MODE_ICONS: Record<MotionMode, IconName> = {
  device: 'device',
  reduce: 'pause',
  full: 'sparkles',
}

/**
 * Akun > Tampilan (D-503): the *Animasi* switch as three radio cards,
 * saved per person on app. and admin. (POST /akun/tampilan). Choosing
 * a card applies it at once, so the person sees the effect before
 * saving; a failed save puts the stored choice back. Below it, the
 * *Pintasan keyboard* switch (UX-04). The section carries the
 * `#tampilan` anchor the shortcut sheet links to.
 */
export function DisplaySettings() {
  const t = useT()
  const { display } = usePage().props
  const saved = display.motion

  return (
    <div id="tampilan" className="scroll-mt-24">
      <Section title={t('common.display.title')} description={t('common.display.intro')}>
        <Form
          action="/akun/tampilan"
          method="post"
          options={{ preserveScroll: true }}
          onError={() => setMotionMode(saved)}
          className="space-y-4"
        >
          {({ processing }) => (
            <>
              <fieldset>
                <legend className="mb-2 text-sm font-semibold">
                  {t('common.display.motion_legend')}
                </legend>
                <div className="grid gap-2">
                  {MOTION_MODES.map((mode) => (
                    <label
                      key={mode}
                      className={cn(
                        'group flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border bg-card p-3',
                        'transition-colors duration-(--duration-fast) ease-standard hover:bg-muted',
                        'has-checked:border-primary has-checked:bg-accent has-checked:text-accent-foreground',
                        'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring'
                      )}
                    >
                      <input
                        type="radio"
                        name="motion"
                        value={mode}
                        defaultChecked={saved === mode}
                        onChange={() => setMotionMode(mode)}
                        className="sr-only"
                      />
                      {/* Icon box sm, neutral tone (design-system.md, Icon boxes) */}
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground group-has-checked:bg-card group-has-checked:text-accent-foreground">
                        <Icon name={MODE_ICONS[mode]} size={16} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">
                          {t(`common.display.motion.${mode}`)}
                        </span>
                        <span className="block text-sm text-muted-foreground group-has-checked:text-accent-foreground">
                          {t(`common.display.motion.${mode}_hint`)}
                        </span>
                      </span>
                      {/* The tick is the non-colour cue of the chosen card. */}
                      <Icon name="check" className="invisible group-has-checked:visible" />
                    </label>
                  ))}
                </div>
              </fieldset>
              <Button type="submit" disabled={processing}>
                {processing ? t('common.status.saving') : t('common.display.save')}
              </Button>
            </>
          )}
        </Form>
        <KeyboardShortcutsRow />
      </Section>
    </div>
  )
}

/**
 * The *Pintasan keyboard* switch: saves on change (its own small form,
 * POST /akun/tampilan with only `keyboard_shortcuts`). The switch and
 * the shared `display` prop change at once; a failed save puts both
 * back. The button opens the same list as `?`.
 */
function KeyboardShortcutsRow() {
  const t = useT()
  const id = useId()
  const { display } = usePage().props
  const saved = display.keyboardShortcuts !== false
  const [on, setOn] = useState(saved)
  const form = useRef<FormComponentRef>(null)

  return (
    <Form
      ref={form}
      action="/akun/tampilan"
      method="post"
      options={{ preserveScroll: true }}
      optimistic={(props, data) => ({
        display: { ...props.display, keyboardShortcuts: data.keyboard_shortcuts === '1' },
      })}
      onError={() => setOn(saved)}
      className="mt-6 border-t pt-5"
    >
      <input type="hidden" name="keyboard_shortcuts" value={on ? '1' : '0'} />
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <label htmlFor={`${id}-switch`} className="text-sm font-semibold">
            {t('common.display.shortcuts_label')}
          </label>
          <p id={`${id}-hint`} className="mt-1 text-sm text-muted-foreground">
            {t('common.display.shortcuts_hint', { mod: keyLabel('Mod') })}
          </p>
        </div>
        <Switch
          id={`${id}-switch`}
          aria-describedby={`${id}-hint`}
          checked={on}
          onCheckedChange={(next) => {
            // The hidden field must hold the new value before the form reads it.
            flushSync(() => setOn(next))
            form.current?.submit()
          }}
          className="mt-0.5"
        />
      </div>
      <Button type="button" variant="outline" className="mt-3" onClick={() => openShortcutSheet()}>
        <Icon name="keyboard" />
        {t('common.display.shortcuts_list')}
      </Button>
    </Form>
  )
}
