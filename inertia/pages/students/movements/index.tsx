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
  filters: { status: 'open' | 'applied'; page: number }
  counts: { open: number; submitted: number }
  canPrepare: boolean
  canDecide: boolean
  hasPrincipal: boolean
  movements: {
    data: MovementItem[]
    meta: { total: number; page: number; perPage: number; lastPage: number }
  }
}

/** /murid/draf (RS-91 part c1, D-695): the props only, until the page is built. */
export default function StudentMovements(_props: Props) {
  return null
}
