import { usePage } from '@inertiajs/react'
import { useT } from '~/lib/i18n'

/**
 * The "Minimal n karakter" hint under a new password field, with the
 * minimum in force for this host (shared prop `passwordMinLength`,
 * D-612): console accounts on admin., school accounts elsewhere.
 */
export function usePasswordHint() {
  const t = useT()
  const { passwordMinLength } = usePage().props
  return t('auth.fields.password_hint', { min: passwordMinLength })
}
