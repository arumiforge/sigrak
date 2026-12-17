import { ApprovalDetail } from '~/components/approvals/approval_detail'
import { useRequestSummary, type ConsoleRequest } from '~/components/approvals/approval_parts'
import { PageHeader } from '~/components/patterns/page_header'
import { useRegisterPageRecord } from '~/components/shell/shell_state'
import { APPROVALS_PATH } from '~/lib/console_approvals'
import { useT } from '~/lib/i18n'

type Props = {
  request: ConsoleRequest
  can: { decide: boolean; propose: boolean }
  twoFactorEnabled: boolean
  /** Needed for "Tarik usulan" and "Batalkan jadwal" by the proposer; without it only Pemilik's actions show. */
  staffId?: number | null
}

/**
 * Konsol /persetujuan/:id (RS-77 part d, admin-panel.md §9, D-592): one
 * usulan on its own page, the phone form of the side sheet. The code
 * and the rejection reason open in a bottom sheet. A decision goes back
 * to the inbox with the server's toast and, when this usulan did not go
 * through, the reason at its row; a field error (the code) comes back
 * to this page and shows under the field.
 */
export default function ConsoleApproval({ request, can, twoFactorEnabled, staffId = null }: Props) {
  const t = useT()
  const summary = useRequestSummary()
  const title = t('console_approvals.detail.title', { id: request.id })
  useRegisterPageRecord({ label: title })

  return (
    <>
      <PageHeader
        title={title}
        description={summary(request)}
        back={{ href: APPROVALS_PATH, label: t('console_approvals.detail.back') }}
      />
      <div className="max-w-2xl pb-24">
        <ApprovalDetail
          request={request}
          can={can}
          twoFactorEnabled={twoFactorEnabled}
          staffId={staffId ?? -1}
          result={null}
          panel="drawer"
        />
      </div>
    </>
  )
}
