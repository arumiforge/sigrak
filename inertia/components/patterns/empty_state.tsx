import type { ReactNode } from 'react'
import { Icon, type IconName } from '~/components/icon'
import kosongBankSoal from '~/images/state/kosong-bank-soal.svg?url'
import kosongDokumen from '~/images/state/kosong-dokumen.svg?url'
import kosongJadwal from '~/images/state/kosong-jadwal.svg?url'
import kosongMurid from '~/images/state/kosong-murid.svg?url'
import kosongNotifikasi from '~/images/state/kosong-notifikasi.svg?url'
import kosongPencarian from '~/images/state/kosong-pencarian.svg?url'
import { cn } from '~/lib/utils'

/** The Codex empty-state illustrations (ai/prompts/002-kosong.md, J-05). */
const illustrations = {
  'murid': kosongMurid,
  'dokumen': kosongDokumen,
  'bank-soal': kosongBankSoal,
  'jadwal': kosongJadwal,
  'pencarian': kosongPencarian,
  'notifikasi': kosongNotifikasi,
} as const

export type EmptyIllustration = keyof typeof illustrations

/**
 * "Nothing here yet" with the next step (design system: "Belum ada
 * murid. Tambahkan satu per satu atau impor dari Excel."). Plain: one
 * icon, one sentence or two, an optional action. A full empty state may
 * show a Codex `illustration` instead of the icon (decorative, about
 * 160 px on phones and 240 px on laptops, centred); the text stays and
 * carries the meaning.
 */
export function EmptyState({
  icon = 'inbox',
  illustration,
  title,
  description,
  action,
  compact = false,
  className,
}: {
  icon?: IconName
  /** A Codex illustration in place of the icon; not for `compact`. */
  illustration?: EmptyIllustration
  title?: string
  description: ReactNode
  action?: ReactNode
  /** Inside a card or list: less padding, no border. */
  compact?: boolean
  className?: string
}) {
  return (
    <div
      className={cn(
        'flex flex-col gap-3',
        illustration
          ? 'items-center text-center'
          : 'items-start text-left sm:items-center sm:text-center',
        compact ? 'py-4' : 'rounded-xl border border-dashed bg-card px-4 py-8 sm:px-8',
        className
      )}
      data-testid="empty-state"
    >
      {illustration ? (
        <img
          src={illustrations[illustration]}
          alt=""
          aria-hidden
          width={240}
          height={240}
          loading="lazy"
          decoding="async"
          className="size-40 lg:size-60"
        />
      ) : (
        <Icon name={icon} size={28} className="text-muted-foreground" />
      )}
      <div className="max-w-md space-y-1">
        {title && <p className="font-bold">{title}</p>}
        <p className="text-muted-foreground">{description}</p>
      </div>
      {action}
    </div>
  )
}
