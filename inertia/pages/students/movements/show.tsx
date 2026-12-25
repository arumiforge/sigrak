type Kind = 'enter' | 'leave' | 'move' | 'wrong_input' | 'delete'
type Status = 'draft' | 'submitted' | 'returned' | 'applied'
type MovementReason =
  | 'transferred_out'
  | 'left'
  | 'deceased'
  | 'other'
  | 'retention_over'
  | 'wrong_input'
  | 'parent_request'
  | 'never_placed'

type MovementItem = {
  publicId: string
  kind: Kind
  status: Status
  pupil: { publicId: string; name: string; nis: string | null }
  fromClass: string | null
  toClass: string | null
  effectiveOn: string | null
  reason: MovementReason | null
  updatedAt: string
}

type Props = {
  movement: MovementItem & {
    revision: number
    note: string | null
    returnNote: string | null
    submittedBy: string | null
    submittedAt: string | null
    returnedAt: string | null
    appliedBy: string | null
    appliedAt: string | null
  }
  can: { edit: boolean; remove: boolean; apply: boolean; return: boolean }
  applyBlockedReason: 'own_draft' | 'not_yet' | null
  hasPrincipal: boolean
}

/** /murid/draf/{movement} (RS-91 part c1, D-695): the props only, until the page is built. */
export default function StudentMovement(_props: Props) {
  return null
}
