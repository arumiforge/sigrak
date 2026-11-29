import { Card } from '@/components/ui/card'

import GarageOperationsConsole, {
  type GarageLevel,
  type GarageSpot,
  type ParkingSession,
  type RatePlan,
  type SessionStatus,
  type VehicleType
} from '@/components/shadcn-studio/blocks/datatable-advanced-08/datatable-advanced-08'

// Duplicated from the component (rather than imported) because this file renders on the server
// and a 'use client' module's exports can't be called directly during server rendering.
const hashString = (value: string) => {
  let hash = 0

  for (let i = 0; i < value.length; i++) {
    hash = (hash << 5) - hash + value.charCodeAt(i)
    hash |= 0
  }

  return Math.abs(hash)
}

const avatarUrl = (name: string) =>
  `https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-${(hashString(name) % 20) + 74}.png`

/** Gender-matched avatar per customer, picked by hand so the portrait agrees with the name — the hash fallback above can't know gender. */
const CUSTOMER_AVATAR_ID: Record<string, number> = {
  'Maria Gonzalez': 76,
  'Derek Finch': 74,
  'Amelia Brooks': 80,
  'Josh Petit': 75,
  'Priya Nair': 81,
  'Nathan Ruiz': 77,
  'Olivia Chen': 82,
  'Marcus Webb': 78,
  'Grace Liu': 84,
  'Liam Foster': 79,
  'Elena Marsh': 85,
  'Jordan Cole': 83,
  'Sofia Lindgren': 86,
  'Tomas Rivera': 88,
  'Aisha Khan': 87,
  'Noah Bennett': 89,
  'Hana Suzuki': 91,
  'Diego Alvarez': 90,
  'Fatima Haidari': 92,
  'Connor Blake': 93,
  'Ingrid Solberg': 76,
  'Owen Marshall': 74,
  'Chloe Dawson': 80,
  'Victor Abara': 75,
  'Isabella Moretti': 81,
  'Daniel Osei': 77,
  'Ravi Deshmukh': 78,
  'Lucia Fernandez': 82,
  'Mateo Garcia': 79,
  'Emma Johansson': 84
}

const customerAvatarUrl = (name: string) =>
  CUSTOMER_AVATAR_ID[name]
    ? `https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-${CUSTOMER_AVATAR_ID[name]}.png`
    : avatarUrl(name)

// Also duplicated from the component — must match its NOW_MINUTE exactly for overstay math to agree.
const NOW_MINUTE = 10 * 60 + 40

const levels: GarageLevel[] = [
  { id: 'l1', label: 'Level 1', shortLabel: 'L1' },
  { id: 'l2', label: 'Level 2', shortLabel: 'L2' },
  { id: 'l3', label: 'Level 3', shortLabel: 'L3' }
]

const BAYS_PER_LEVEL = 3
const SPOTS_PER_ROW = 6

// Each level fills to a different share of its 36 spots (busiest near the entrance, quietest on
// the top level) rather than an identical count everywhere, so occupancy reads as real traffic
// rather than generated data. 1 in every 6 spots is reserved as a vacancy pool regardless, for the
// surge simulator and the garage's small out-of-service set to draw from.
const LEVEL_OCCUPANCY_TARGET = [29, 21, 14]

// Mirrors the candidate/occupied-slice logic in buildLevelSessions below, but purely from bay/row/
// number structure — needed here, before spots or sessions exist, so EV chargers only ever land on
// spots that will actually end up occupied (a charger on a spot nobody parks in never shows a badge).
const CANDIDATE_CODES_IN_ORDER = Array.from({ length: BAYS_PER_LEVEL }, (_, i) => i + 1).flatMap(bay =>
  (['A', 'B'] as const).flatMap(row =>
    Array.from({ length: SPOTS_PER_ROW - 1 }, (_, i) => i + 1).map(number => `${bay}${row}${number}`)
  )
)

const occupiedCodesForLevel = (levelIndex: number) =>
  CANDIDATE_CODES_IN_ORDER.slice(-(LEVEL_OCCUPANCY_TARGET[levelIndex] ?? CANDIDATE_CODES_IN_ORDER.length))

// 6 EV chargers per level (18 total), stride-picked from that level's actually-occupied spots
// (never the accessible spot) so every charger lands on a car that will really be shown
// parked/overstayed — quieter levels naturally cluster EV spots in their busier bays, which still
// reads as balanced since it follows the same occupancy pattern as every other spot on that level.
const EV_CHARGERS_PER_LEVEL = 6

const EV_SPOT_CODES_BY_LEVEL = new Map(
  levels.map((level, levelIndex) => {
    const eligible = occupiedCodesForLevel(levelIndex).filter(code => code !== '1A1')
    const seed = hashString(`ev-${level.id}`)
    const stride = 3 + (seed % 5)
    const codes = new Set<string>()
    let index = seed % eligible.length

    while (codes.size < Math.min(EV_CHARGERS_PER_LEVEL, eligible.length)) {
      codes.add(eligible[index % eligible.length])
      index += stride
    }

    return [level.id, codes] as const
  })
)

// Each level has 3 bays, each bay has a row A and row B of 6 spots facing a shared drive aisle —
// 36 spots per level, enough to hold 30 parked vehicles with headroom left for the surge
// simulator to route into. Bay 1's row A spot 1 is the accessible spot; bay 1's row A spot 6 is
// the compact spot.
const spots: GarageSpot[] = levels.flatMap(level =>
  Array.from({ length: BAYS_PER_LEVEL }, (_, i) => i + 1).flatMap(bay =>
    (['A', 'B'] as const).flatMap(row =>
      Array.from({ length: SPOTS_PER_ROW }, (_, i) => {
        const number = i + 1
        const code = `${bay}${row}${number}`

        const type: GarageSpot['type'] =
          bay === 1 && row === 'A' && number === 1
            ? 'accessible'
            : bay === 1 && row === 'A' && number === SPOTS_PER_ROW
              ? 'compact'
              : EV_SPOT_CODES_BY_LEVEL.get(level.id)?.has(code)
                ? 'ev'
                : 'standard'

        return {
          id: `${level.id}-${code}`,
          levelId: level.id,
          bay,
          row,
          number,
          code,
          type
        }
      })
    )
  )
)

const CUSTOMER_NAMES = [
  'Maria Gonzalez',
  'Derek Finch',
  'Amelia Brooks',
  'Josh Petit',
  'Priya Nair',
  'Nathan Ruiz',
  'Olivia Chen',
  'Marcus Webb',
  'Grace Liu',
  'Liam Foster',
  'Elena Marsh',
  'Jordan Cole',
  'Sofia Lindgren',
  'Tomas Rivera',
  'Aisha Khan',
  'Noah Bennett',
  'Hana Suzuki',
  'Diego Alvarez',
  'Fatima Haidari',
  'Connor Blake',
  'Ingrid Solberg',
  'Owen Marshall',
  'Chloe Dawson',
  'Victor Abara',
  'Isabella Moretti',
  'Daniel Osei',
  'Ravi Deshmukh',
  'Lucia Fernandez',
  'Mateo Garcia',
  'Emma Johansson'
]

const PLATE_LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ'

const plateFor = (seed: number) => {
  const digit = (seed % 9) + 1
  const l1 = PLATE_LETTERS[(seed * 7) % PLATE_LETTERS.length]
  const l2 = PLATE_LETTERS[(seed * 13) % PLATE_LETTERS.length]
  const l3 = PLATE_LETTERS[(seed * 19) % PLATE_LETTERS.length]
  const digits = ((seed * 37) % 900) + 100

  return `${digit}${l1}${l2}${l3}${digits}`
}

const buildLevelSessions = (level: GarageLevel, levelIndex: number): ParkingSession[] => {
  const levelSpots = spots.filter(spot => spot.levelId === level.id)
  const candidates = levelSpots.filter((_, i) => i % SPOTS_PER_ROW !== SPOTS_PER_ROW - 1)
  const target = LEVEL_OCCUPANCY_TARGET[levelIndex] ?? candidates.length

  const occupiedSpots = candidates.slice(-target)

  return occupiedSpots.map((spot, i) => {
    const seed = levelIndex * 31 + i

    // Sessions are interleaved round-robin across levels below (L1-0, L2-0, L3-0, L1-1, …), so
    // the final table order is `globalIndex = i * levelCount + levelIndex`, not `i`. Keying
    // status/rate-plan/payment variety off `i` alone meant the first page — which only spans a
    // couple values of `i` once interleaved — stayed almost entirely "Parked". Keying off the
    // post-interleave position instead guarantees a mix within the first few rows.
    const globalIndex = i * levels.length + levelIndex

    const customerName = CUSTOMER_NAMES[(levelIndex * 7 + i) % CUSTOMER_NAMES.length]
    const isEv = spot.type === 'ev'

    const status: SessionStatus = globalIndex % 7 === 6 ? 'overstayed' : globalIndex % 5 === 4 ? 'reserved' : 'parked'

    const ratePlan: RatePlan = isEv
      ? 'ev-session'
      : globalIndex % 8 === 7
        ? 'monthly'
        : globalIndex % 4 === 3
          ? 'daily'
          : 'hourly'

    const vehicleType: VehicleType = isEv ? 'ev' : (['sedan', 'suv', 'motorcycle'] as const)[i % 3]

    const sessionBudget =
      ratePlan === 'monthly' ? 30 * 24 * 60 : ratePlan === 'daily' ? 24 * 60 : 60 + ((seed * 23) % 150)

    // Overstay severity is derived backwards from "now" rather than forward from entry time, so
    // minutes-over spreads realistically from a few minutes to a few hours (some cars just missed
    // their window, others have been sitting for a while) instead of clustering every car into the
    // same narrow band.
    const overstayMinutes = 5 + ((seed * 11) % 180)
    const entryMinute = status === 'overstayed' ? NOW_MINUTE - overstayMinutes - (45 + (seed % 60)) : 480 + (seed % 150)
    const expectedExitMinute = status === 'overstayed' ? NOW_MINUTE - overstayMinutes : entryMinute + sessionBudget

    const revenue =
      ratePlan === 'monthly'
        ? 160 + (seed % 80)
        : ratePlan === 'daily'
          ? 28 + (seed % 25)
          : ratePlan === 'ev-session'
            ? 20 + (seed % 20)
            : 6 + (seed % 20)

    return {
      id: `${level.id}-s${i + 1}`,
      spotId: spot.id,
      plate: plateFor(seed),
      vehicleType,
      customerName,
      customerAvatar: customerAvatarUrl(customerName),
      entryMinute,
      expectedExitMinute,
      status,
      ratePlan,
      paymentStatus: globalIndex % 6 === 5 ? 'failed' : globalIndex % 4 === 3 ? 'pending' : 'paid',
      revenue,
      kwhDelivered: isEv ? 5 + (seed % 30) : undefined,
      kwhTarget: isEv ? 40 : undefined
    }
  })
}

// Interleaved round-robin across levels (L1-0, L2-0, L3-0, L1-1, L2-1, …) rather than
// concatenated per level, so the first page of the table already mixes levels and statuses
// instead of showing 8 identical "Parked · Level 1" rows.
const perLevelSessions = levels.map((level, levelIndex) => buildLevelSessions(level, levelIndex))
const maxLevelSessionCount = Math.max(...perLevelSessions.map(list => list.length))

const sessions: ParkingSession[] = Array.from({ length: maxLevelSessionCount }, (_, i) =>
  perLevelSessions.map(list => list[i]).filter((session): session is ParkingSession => session !== undefined)
).flat()

const DataTablePreview = () => {
  return (
    <div className='py-6 2xl:py-24'>
      <div className='mx-auto max-w-7xl max-xl:mx-6'>
        <Card className='mx-auto w-full rounded-lg py-0'>
          <GarageOperationsConsole levels={levels} spots={spots} sessions={sessions} />
        </Card>
      </div>
    </div>
  )
}

export default DataTablePreview
