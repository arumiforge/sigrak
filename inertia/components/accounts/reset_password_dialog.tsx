import { useId, useState, type FormEvent } from 'react'
import { router } from '@inertiajs/react'
import { FormField } from '~/components/patterns/form_field'
import { ResponsiveDialog } from '~/components/patterns/responsive_dialog'
import { Button } from '~/components/ui/button'
import { PhoneInput } from '~/components/ui/phone_input'
import { RadioGroup, RadioGroupItem } from '~/components/ui/radio_group'
import { useT } from '~/lib/i18n'

type Method = 'initial_password' | 'whatsapp_link'
const METHODS: Method[] = ['initial_password', 'whatsapp_link']

/**
 * Resetting someone's password (D-681), by the operator on Guru or by
 * Tim SIGRAK in the console: a new initial password shown once, or a
 * set-password link for the person's WhatsApp. The dialog names the
 * consequence (every session of the account ends) and keeps focus on
 * the first choice, never on the submit button; Enter in the number
 * field submits. A refused number stays in the dialog with its error;
 * other refusals come back as a flash toast after it closes.
 */
export function ResetPasswordDialog({
  target,
  onClose,
  note,
}: {
  /** The account to reset; null keeps the dialog closed. */
  target: { action: string; name: string } | null
  onClose: () => void
  /** An extra line, e.g. where the result shows on the console school page. */
  note?: string
}) {
  const t = useT()
  const id = useId()
  const [method, setMethod] = useState<Method>('initial_password')
  const [phone, setPhone] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [processing, setProcessing] = useState(false)

  const close = () => {
    if (processing) return
    setMethod('initial_password')
    setPhone('')
    setErrors({})
    onClose()
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!target) return
    router.post(
      target.action,
      method === 'whatsapp_link' ? { method, whatsapp: phone } : { method },
      {
        preserveScroll: true,
        onStart: () => setProcessing(true),
        onError: (found) => setErrors(found),
        onSuccess: () => {
          setProcessing(false)
          close()
        },
        onFinish: () => setProcessing(false),
      }
    )
  }

  const formId = `${id}-reset`

  return (
    <ResponsiveDialog
      open={target !== null}
      onOpenChange={(open) => !open && close()}
      title={t('accounts.reset.title', { name: target?.name ?? '' })}
      description={t('accounts.reset.body', { name: target?.name ?? '' })}
      footer={
        <>
          <Button variant="outline" onClick={close} disabled={processing}>
            {t('common.actions.cancel')}
          </Button>
          <Button type="submit" form={formId} disabled={processing} data-testid="reset-submit">
            {processing ? t('accounts.reset.processing') : t('accounts.reset.submit')}
          </Button>
        </>
      }
    >
      <form
        id={formId}
        onSubmit={submit}
        className="space-y-4 px-4 pb-4 sm:px-0 sm:pb-0"
        noValidate
      >
        <fieldset className="space-y-2">
          <legend className="mb-2 text-sm font-semibold">{t('accounts.reset.method_label')}</legend>
          <RadioGroup
            value={method}
            onValueChange={(next) => setMethod(next as Method)}
            className="gap-2"
          >
            {METHODS.map((choice) => (
              <label
                key={choice}
                htmlFor={`${id}-${choice}`}
                className="flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-accent/40"
              >
                <RadioGroupItem
                  value={choice}
                  id={`${id}-${choice}`}
                  className="mt-0.5"
                  autoFocus={choice === 'initial_password'}
                />
                <span className="min-w-0">
                  <span className="block font-semibold">{t(`accounts.reset.${choice}_label`)}</span>
                  <span className="block text-sm text-muted-foreground">
                    {t(`accounts.reset.${choice}_help`)}
                  </span>
                </span>
              </label>
            ))}
          </RadioGroup>
          {errors.method && <p className="text-sm text-destructive">{errors.method}</p>}
        </fieldset>

        {method === 'whatsapp_link' && (
          <FormField label={t('accounts.create.whatsapp_label')} error={errors.whatsapp}>
            {(field) => (
              <PhoneInput {...field} name="whatsapp" value={phone} onValueChange={setPhone} />
            )}
          </FormField>
        )}

        {note && <p className="text-sm text-muted-foreground">{note}</p>}
      </form>
    </ResponsiveDialog>
  )
}
