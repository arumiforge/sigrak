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

type Props = {
  mode: 'create' | 'edit'
  kind: Kind
  pupil: { publicId: string; name: string; nis: string | null; className: string | null }
  classes: { publicId: string; name: string; startsOn: string; endsOn: string }[]
  reasons: MovementReason[]
  movement: {
    publicId: string
    revision: number
    class: string | null
    effectiveOn: string | null
    reason: MovementReason | null
    note: string | null
    returnNote: string | null
    status: Status
  } | null
  defaults: { effectiveOn: string | null }
}

/** /murid/{student}/draf/buat and /murid/draf/{movement}/ubah (RS-91 part c1, D-695): the props only, until the page is built. */
export default function StudentMovementForm(_props: Props) {
  return null
}
