import { usePage } from '@inertiajs/react'
import { termNameOf, termSourceOf, type TermRow } from '~/components/configuration/term_draft'
import { StatusChip } from '~/components/patterns/status_chip'
import { useT } from '~/lib/i18n'

/**
 * Shared parts of Istilah (RS-75 part c, D-584): a term's name in words
 * and the chip that says where the term in force comes from.
 */

/**
 * "Sebutan wali kelas (SD)" for `common.terms.homeroom_teacher.sd`, or
 * null where the `texts` messages are not loaded or the term has no name.
 */
export function useTermLabel() {
  const t = useT()
  const { messages } = usePage().props
  const has = (key: string) => messages[key] !== undefined
  return (key: string): string | null => {
    const { term, variant } = termNameOf(key)
    const nameKey = `texts.school_terms.names.${term}`
    if (!has(nameKey)) return null
    const name = t(nameKey)
    const variantKey = variant ? `texts.school_terms.variants.${variant}` : null
    if (!variant) return name
    return t('texts.school_terms.name_with_variant', {
      name,
      variant: variantKey && has(variantKey) ? t(variantKey) : variant.toUpperCase(),
    })
  }
}

/** "Istilah sekolah", "Nasional", "Profil Jenjang" or "Bawaan", with the flag of a school term that waits. */
export function TermSourceChips({ row }: { row: TermRow }) {
  const t = useT()
  const source = termSourceOf(row)
  return (
    <span className="flex flex-wrap items-center gap-1.5">
      <StatusChip
        tone={source === 'school' ? 'primary' : 'neutral'}
        icon={source === 'school' ? 'school' : undefined}
      >
        {source === 'school'
          ? t('texts.school_terms.source.school')
          : `${t('texts.school_terms.source_label')}: ${t(`texts.school_terms.source.${source}`)}`}
      </StatusChip>
      {row.status === 'default_changed' && (
        <StatusChip tone="warning" icon>
          {t('texts.status.default_changed')}
        </StatusChip>
      )}
      {row.status === 'orphaned' && (
        <StatusChip tone="neutral" icon="archive">
          {t('texts.status.orphaned')}
        </StatusChip>
      )}
      {row.pendingRequestId !== null && (
        <StatusChip tone="info" icon="calendar">
          {t('texts.school_terms.pending')}
        </StatusChip>
      )}
    </span>
  )
}
