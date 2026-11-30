import { Form, usePage } from '@inertiajs/react'
import { Icon, type IconName } from '~/components/icon'
import { Section } from '~/components/section'
import { Button } from '~/components/ui/button'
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
 * saving; a failed save puts the stored choice back. The *Pintasan
 * keyboard* switch joins this section with the shortcuts (UX-04).
 */
export function DisplaySettings() {
  const t = useT()
  const { display } = usePage().props
  const saved = display.motion

  return (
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
    </Section>
  )
}
