'use client'

// React Imports
import { useEffect, useId, useRef, useState } from 'react'

// Third-party Imports
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

// Component Imports
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'

// Util Imports
import { cn } from '@/lib/utils'

type Team = {
  team: string
  members: {
    index: number
    name: string
    src?: string
  }[]
}

const INTERVAL = 3000
const IMG = 'https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-'

const teams: Team[] = [
  {
    team: 'Frontend developers',
    members: [
      { index: 0, name: 'Ava Miller', src: `${IMG}81.png` },
      { index: 2, name: 'Noah Clark' },
      { index: 3, name: 'Liam Turner', src: `${IMG}78.png` },
      { index: 7, name: 'Emma Davis', src: `${IMG}80.png` }
    ]
  },
  {
    team: 'Marketing members',
    members: [
      { index: 1, name: 'Sophia Reed', src: `${IMG}76.png` },
      { index: 3, name: 'Jack Wilson' },
      { index: 5, name: 'Mia Brooks', src: `${IMG}82.png` },
      { index: 8, name: 'Oliver Hayes' }
    ]
  },
  {
    team: 'UI/UX Designers',
    members: [
      { index: 0, name: 'Lucas Grant', src: `${IMG}78.png` },
      { index: 3, name: 'Ella Ward' },
      { index: 5, name: 'Henry Cole', src: `${IMG}80.png` },
      { index: 7, name: 'Zoe Bennett', src: `${IMG}77.png` }
    ]
  }
]

const getInitials = (name: string) =>
  name
    .split(' ')
    .map(part => part[0])
    .join('')
    .slice(0, 2)

// The original illustration, unchanged (shown in 1x1)
const OriginalTeamGrid = () => {
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    const intervalId = setInterval(() => setCurrent(prev => (prev + 1) % teams.length), INTERVAL)

    return () => clearInterval(intervalId)
  }, [])

  const activeTeam = teams[current]

  return (
    <div className='w-full max-w-sm py-5'>
      <div className='grid grid-cols-3 gap-3 px-2.75'>
        {Array.from({ length: 9 }, (_, i) => {
          const member = activeTeam.members.find(item => item.index === i)

          return (
            <motion.div
              key={i}
              layout
              animate={{ opacity: 1 }}
              transition={{
                layout: { duration: 0.4, ease: [0.4, 0, 0.2, 1] },
                opacity: { duration: 0.3 }
              }}
              className={cn(
                'grid h-27.5 place-content-center rounded-xl border transition-all duration-300',
                member && 'bg-card shadow-sm hover:shadow-xl'
              )}
            >
              <AnimatePresence mode='wait'>
                {member && (
                  <motion.div
                    key={`${current}-${member.name}`}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ duration: 0.4, ease: [0.44, 1.24, 0.84, 1.12] }}
                  >
                    <Avatar className='size-14'>
                      {member.src && <AvatarImage src={member.src} alt={member.name} />}
                      <AvatarFallback className='bg-primary/10 text-primary text-base font-medium'>
                        {getInitials(member.name)}
                      </AvatarFallback>
                    </Avatar>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}

/* The bigger sizes. The grid stays close to the original (3 or 4 columns, at most 4 rows, same tiles, now with
   first names and online dots) and a team card sits next to it (under it in 1x2). The card belongs to the grid:
   - the team switcher, the team name and how many people are in it and online
   - a spotlight on one member (their tile gets a ring); it moves on by itself, and hovering or clicking a tile shows
     that person
   - who is online, and the member's numbers (when the card is tall enough)
   - Invite, which adds the team's next person to the grid */

// Short labels for the team switcher (same order as `teams`)
const TEAM_LABELS = ['Frontend', 'Marketing', 'Design']

// More people for each team, after its four original members
const MORE_MEMBERS: string[][] = [
  [
    'Mason Reed',
    'Chloe Park',
    'Ethan Brooks',
    'Grace Kim',
    'Leo Martin',
    'Isla Young',
    'Owen Price',
    'Ruby Shaw',
    'Caleb Ross',
    'Nora Fox',
    'Adam Lee',
    'Lily Hart'
  ],
  [
    'Harper Lane',
    'Ryan Ford',
    'Ivy Chen',
    'Daniel Webb',
    'Aria Stone',
    'Max Hall',
    'Leah Grant',
    'Sam Patel',
    'Maya Ruiz',
    'Ben Carter',
    'Tara Bell',
    'Eli Morgan'
  ],
  [
    'Aiden Moore',
    'Clara Hughes',
    'Theo Walsh',
    'Lucy Adams',
    'Jonah Price',
    'Sara Nolan',
    'Kai Turner',
    'Emily Ross',
    'Felix Gray',
    'Hazel King',
    'Omar Haddad',
    'June Park'
  ]
]

// Bento-grid images available for photos (a team only uses the ones its original members do not)
const PHOTOS = [76, 77, 78, 80, 81, 82]

type Member = { name: string; src?: string; online: boolean }

const rosterOf = (team: number): Member[] => {
  const originals = teams[team].members
  const free = PHOTOS.map(photo => `${IMG}${photo}.png`).filter(src => !originals.some(member => member.src === src))

  return [
    ...originals.map(({ name, src }) => ({ name, src })),

    // Every other extra member gets one of the free photos, the rest show initials
    ...MORE_MEMBERS[team].map((name, index) => ({ name, src: index % 2 === 0 ? free[index / 2] : undefined }))
  ].map((member, index) => ({ ...member, online: (index + team) % 3 !== 1 }))
}

const ROSTERS = teams.map((_, index) => rosterOf(index))

// Detail for the spotlight, derived from the member's place on the roster
const ROLES = [
  ['Frontend developer', 'Senior engineer', 'Tech lead', 'Web developer'],
  ['Growth marketer', 'Content lead', 'Brand manager', 'SEO specialist'],
  ['Product designer', 'UX researcher', 'Design lead', 'UI designer']
]

const CITIES = ['Pune', 'London', 'Berlin', 'Paris', 'Lisbon', 'Dubai']

const detailsOf = (team: number, index: number) => ({
  role: ROLES[team][index % ROLES[team].length],
  city: CITIES[(index * 2 + team) % CITIES.length],
  projects: 4 + ((index * 7 + team * 3) % 15),
  joined: 2019 + ((index + team) % 6)
})

// Recent activity in the tall card: the team's members, each with one of these
const ACTIVITY = [
  { text: 'joined the team', time: '2m' },
  { text: 'shared a design file', time: '18m' },
  { text: 'closed 3 tasks', time: '1h' },
  { text: 'updated the roadmap', time: '3h' },
  { text: 'commented on Sprint 14', time: '5h' },
  { text: 'started a huddle', time: '1d' }
]

// When the bigger layout is used and how it is sized (measured in the browser)
const WIDE_MIN_WIDTH = 600 // 2x1 / 3x1 / 2x2 / 3x2: grid and card side by side
const TALL_MIN_HEIGHT = 440 // 1x2: card under the grid
const ORIGINAL_HEIGHT = 394 // py-5 + 3 tiles of 110 + 2 gaps of 12

const TILE = { width: 110, maxWidth: 130, height: 110, maxHeight: 120, minHeight: 88, gap: 12 }
const MAX_COLUMNS = 4
const MAX_ROWS = 4
const PADDING = 12
const PANEL_GAP = 16
const PANEL = { share: 0.36, minWidth: 260, maxWidth: 320 }

// What the card shows depends on its height (measured): padding and border 34 + switcher 32 + team 36 + spotlight 60
// + invite 32 + gaps 36
const PANEL_MIN_HEIGHT = 230
const PANEL_ACTIONS_MIN_HEIGHT = 268 // + Message / Profile buttons (38)
const PANEL_ONLINE_MIN_HEIGHT = 330 // + who is online (50 + gap)
const PANEL_STATS_MIN_HEIGHT = 390 // + projects, joined, city (44 + gap)
const ACTIVITY_ROW = 28 // + recent activity: gap 12 + title 16 + gap 6, then rows of 24 + gap 4 while they fit

const activityRows = (height: number) =>
  Math.max(0, Math.floor((height - PANEL_STATS_MIN_HEIGHT - 12 - 22 + 4) / ACTIVITY_ROW))

const PANEL_STACKED_HEIGHT = PANEL_ACTIONS_MIN_HEIGHT // 1x2: height the card under the grid aims for

const TILE_NAME_MIN_HEIGHT = 88 // tile tall enough for the first name under the avatar (56 + 6 + 16 + room)
const FILL = 0.45 // share of the cells taken by members, like the original 4 of 9
const INVITE_ROOM = 3 // people kept back so Invite always has someone to add
const SPOT_MS = 2500 // the spotlight moves on this often; the team changes every TEAM_TICKS spotlights
const TEAM_TICKS = 2
const HOLD_MS = 2500 // after a click, the board waits this long (plus one SPOT_MS) before it moves on
const ONLINE_SHOWN = 5 // avatars in the "Online now" group before the +N count

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

type Board = {
  stacked: boolean
  scale: number
  columns: number
  rows: number
  tile: { width: number; height: number }
  panel: { width: number; height: number }
}

const gridHeight = (rows: number, tileHeight: number) => rows * tileHeight + (rows - 1) * TILE.gap

const layoutBoard = (width: number, height: number): Omit<Board, 'scale'> => {
  const innerWidth = width - PADDING * 2
  const innerHeight = height - PADDING * 2

  // 1x2: three columns, the card under the grid (two rows of tiles when three would squeeze the card)
  if (width < WIDE_MIN_WIDTH) {
    const tileWidth = Math.min(TILE.maxWidth, (innerWidth - TILE.gap * 2) / 3)

    const tileFor = (rows: number) => {
      const room = innerHeight - PANEL_GAP - PANEL_STACKED_HEIGHT - TILE.gap * (rows - 1)

      return clamp(room / rows, TILE.minHeight, TILE.height)
    }

    const rows = innerHeight - PANEL_GAP - gridHeight(3, tileFor(3)) >= PANEL_MIN_HEIGHT ? 3 : 2
    const tileHeight = tileFor(rows)

    return {
      stacked: true,
      columns: 3,
      rows,
      tile: { width: tileWidth, height: tileHeight },
      panel: { width: innerWidth, height: innerHeight - PANEL_GAP - gridHeight(rows, tileHeight) }
    }
  }

  // Side by side: the card takes a share of the width, the grid the rest; both are as tall as the grid
  const panelWidth = clamp(innerWidth * PANEL.share, PANEL.minWidth, PANEL.maxWidth)
  const gridRoom = innerWidth - panelWidth - PANEL_GAP
  const columns = clamp(Math.floor((gridRoom + TILE.gap) / (TILE.width + TILE.gap)), 3, MAX_COLUMNS)
  const tileWidth = Math.min(TILE.maxWidth, (gridRoom - TILE.gap * (columns - 1)) / columns)

  // As many rows as fit at about the original tile height, never shorter than minHeight
  const fitting = Math.floor((innerHeight + TILE.gap) / (TILE.minHeight + TILE.gap))
  const rows = clamp(Math.min(fitting, Math.round((innerHeight + TILE.gap) / (TILE.height + TILE.gap))), 1, MAX_ROWS)
  const tileHeight = Math.min(TILE.maxHeight, (innerHeight - TILE.gap * (rows - 1)) / rows)

  return {
    stacked: false,
    columns,
    rows,
    tile: { width: tileWidth, height: tileHeight },
    panel: { width: panelWidth, height: gridHeight(rows, tileHeight) }
  }
}

// In slots too short for the card (or, in 1x2, for the card plus two rows of tiles) the board is laid out at the
// height it needs and scaled down to fit, so nothing is cut
const getBoard = (width: number, height: number): Board => {
  const innerHeight = height - PADDING * 2

  const needed =
    width < WIDE_MIN_WIDTH ? PANEL_MIN_HEIGHT + PANEL_GAP + gridHeight(2, TILE.minHeight) : PANEL_MIN_HEIGHT

  const scale = innerHeight > 0 && innerHeight < needed ? innerHeight / needed : 1

  return { ...layoutBoard(width / scale, height / scale), scale }
}

// Cells in a fixed shuffled order per team and grid size, so each team has its own spread
const shuffledCells = (count: number, seed: number) => {
  const cells = Array.from({ length: count }, (_, index) => index)
  let state = seed * 9301 + count * 49297

  for (let index = cells.length - 1; index > 0; index--) {
    state = (state * 9301 + 49297) % 233280

    const swap = Math.floor((state / 233280) * (index + 1))

    ;[cells[index], cells[swap]] = [cells[swap], cells[index]]
  }

  return cells
}

// One clock for the board: every SPOT_MS the spotlight moves on, every TEAM_TICKS ticks the team changes. A click
// restarts the wait (HOLD_MS) before it carries on.
const useBoardClock = (live: boolean) => {
  const [tick, setTick] = useState(0)
  const [hold, setHold] = useState(0)

  useEffect(() => {
    if (!live) return

    let timer: ReturnType<typeof setInterval> | undefined

    const run = () => {
      timer = setInterval(() => setTick(prev => prev + 1), SPOT_MS)
    }

    const wait = hold ? setTimeout(run, HOLD_MS) : undefined

    if (!hold) run()

    return () => {
      clearTimeout(wait)
      clearInterval(timer)
    }
  }, [live, hold])

  const pause = () => setHold(prev => prev + 1)

  return { tick, setTick, pause }
}

const PlusIcon = () => (
  <svg
    viewBox='0 0 24 24'
    fill='none'
    stroke='currentColor'
    strokeWidth='2'
    strokeLinecap='round'
    className='size-3.5'
    aria-hidden='true'
  >
    <path d='M12 5v14M5 12h14' />
  </svg>
)

type PlacedMember = Member & { index: number }

const MemberAvatar = ({ member, className, dot }: { member: Member; className: string; dot?: string }) => (
  <span className='relative shrink-0'>
    <Avatar className={className}>
      {member.src && <AvatarImage src={member.src} alt={member.name} />}
      <AvatarFallback className='bg-primary/10 text-primary font-medium'>{getInitials(member.name)}</AvatarFallback>
    </Avatar>
    {member.online && dot && (
      <span className={cn('border-card absolute right-0 bottom-0 rounded-full border-2 bg-emerald-500', dot)} />
    )}
  </span>
)

// Overlapping avatars of the people who are online. Each avatar sits on a solid card-coloured base, so the
// translucent initials fallback never lets the avatar behind it show through, and the card-coloured ring cuts a clean
// gap between neighbours. The overflow count is a matching circle at the end of the stack.
const OnlineGroup = ({ online }: { online: Member[] }) => (
  <div className='flex items-center -space-x-2'>
    {online.slice(0, ONLINE_SHOWN).map(member => (
      <Avatar key={member.name} className='bg-card ring-card size-7 shrink-0 text-[10px] ring-2'>
        {member.src && <AvatarImage src={member.src} alt={member.name} />}
        <AvatarFallback className='bg-primary/10 text-primary text-[10px] font-medium'>
          {getInitials(member.name)}
        </AvatarFallback>
      </Avatar>
    ))}
    {online.length > ONLINE_SHOWN && (
      <span className='bg-muted text-muted-foreground ring-card relative z-10 grid size-7 shrink-0 place-items-center rounded-full text-[10px] font-medium tabular-nums ring-2'>
        +{online.length - ONLINE_SHOWN}
      </span>
    )}
  </div>
)

type TeamCardProps = {
  tabsId: string
  team: number
  members: PlacedMember[]
  spotlight?: PlacedMember
  canInvite: boolean
  height: number
  onSelectTeam: (team: number) => void
  onInvite: () => void
}

const TeamCard = ({ tabsId, team, members, spotlight, canInvite, height, onSelectTeam, onInvite }: TeamCardProps) => {
  const online = members.filter(member => member.online)
  const details = spotlight && detailsOf(team, spotlight.index)

  return (
    <div className='bg-card flex size-full min-h-0 flex-col gap-3 overflow-hidden rounded-xl border p-4 shadow-sm'>
      {/* team switcher */}
      <div role='tablist' className='bg-muted flex shrink-0 rounded-lg p-0.5'>
        {TEAM_LABELS.map((label, index) => (
          <button
            key={label}
            type='button'
            role='tab'
            aria-selected={index === team}
            onClick={() => onSelectTeam(index)}
            className={cn(
              'relative h-7 flex-1 cursor-pointer rounded-md px-2 text-xs font-medium transition-colors',
              index === team ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {index === team && (
              <motion.span
                layoutId={tabsId}
                className='bg-background absolute inset-0 rounded-md shadow-sm'
                transition={{ type: 'spring', stiffness: 400, damping: 34 }}
              />
            )}
            <span className='relative'>{label}</span>
          </button>
        ))}
      </div>

      {/* team name and counts */}
      <div className='shrink-0'>
        <AnimatePresence mode='wait' initial={false}>
          <motion.p
            key={team}
            className='truncate text-sm leading-5 font-semibold'
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
          >
            {teams[team].team}
          </motion.p>
        </AnimatePresence>
        <p className='text-muted-foreground flex items-center gap-1.5 text-xs leading-4 tabular-nums'>
          {members.length} members
          <span className='size-1.5 rounded-full bg-emerald-500' />
          {online.length} online
        </p>
      </div>

      {/* spotlight: the member whose tile has the ring */}
      <div className='bg-muted/50 shrink-0 rounded-lg p-2.5'>
        <AnimatePresence mode='wait' initial={false}>
          {spotlight && details && (
            <motion.div
              key={`${team}-${spotlight.name}`}
              className='flex flex-col gap-2.5'
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
            >
              <div className='flex items-center gap-2.5'>
                <MemberAvatar member={spotlight} className='size-10 text-sm' dot='size-3' />
                <div className='min-w-0 flex-1'>
                  <p className='truncate text-sm leading-5 font-medium'>{spotlight.name}</p>
                  <p className='text-muted-foreground truncate text-xs leading-4'>{details.role}</p>
                </div>
              </div>
              {height >= PANEL_ACTIONS_MIN_HEIGHT && (
                <div className='flex gap-2'>
                  <span className='bg-primary text-primary-foreground grid h-7 flex-1 cursor-pointer place-items-center rounded-md text-xs'>
                    Message
                  </span>
                  <span className='bg-background grid h-7 flex-1 cursor-pointer place-items-center rounded-md border text-xs'>
                    Profile
                  </span>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* who is online */}
      {height >= PANEL_ONLINE_MIN_HEIGHT && (
        <div className='shrink-0'>
          <p className='text-muted-foreground mb-1.5 text-xs leading-4'>Online now</p>
          <OnlineGroup online={online} />
        </div>
      )}

      {/* the spotlight member's numbers */}
      {height >= PANEL_STATS_MIN_HEIGHT && details && (
        <div className='grid shrink-0 grid-cols-3 gap-2'>
          {[
            { label: 'Projects', value: details.projects },
            { label: 'Joined', value: details.joined },
            { label: 'Based in', value: details.city }
          ].map(stat => (
            <div key={stat.label} className='bg-muted/50 min-w-0 rounded-lg px-2 py-1.5'>
              <p className='text-muted-foreground text-[11px] leading-4'>{stat.label}</p>
              <p className='truncate text-xs leading-4 font-semibold tabular-nums'>{stat.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* recent activity, as many rows as fit (newest member first) */}
      {height >= PANEL_STATS_MIN_HEIGHT && activityRows(height) > 0 && (
        <div className='min-h-0 shrink-0'>
          <p className='text-muted-foreground mb-1.5 text-xs leading-4'>Recent activity</p>
          <AnimatePresence mode='wait' initial={false}>
            <motion.ul
              key={team}
              className='flex flex-col gap-1'
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {[...members]
                .reverse()
                .slice(0, Math.min(activityRows(height), ACTIVITY.length))
                .map((member, index) => (
                  <li key={member.name} className='flex h-6 items-center gap-2 text-xs'>
                    <MemberAvatar member={member} className='size-6 text-[10px]' />
                    <span className='text-muted-foreground min-w-0 flex-1 truncate'>
                      <span className='text-foreground font-medium'>{member.name.split(' ')[0]}</span>{' '}
                      {ACTIVITY[index].text}
                    </span>
                    <span className='text-muted-foreground shrink-0 text-[11px] tabular-nums'>
                      {ACTIVITY[index].time}
                    </span>
                  </li>
                ))}
            </motion.ul>
          </AnimatePresence>
        </div>
      )}

      {/* invite the team's next person (fills the next free tile) */}
      <button
        type='button'
        onClick={onInvite}
        disabled={!canInvite}
        className='hover:bg-muted mt-auto flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-dashed text-xs font-medium transition-colors disabled:cursor-default disabled:opacity-50'
      >
        <PlusIcon />
        {canInvite ? `Invite to ${TEAM_LABELS[team]}` : 'Team is full'}
      </button>
    </div>
  )
}

type TeamBoardProps = { width: number; height: number }

const TeamBoard = ({ width, height }: TeamBoardProps) => {
  const tabsId = useId()
  const reduceMotion = useReducedMotion()
  const [hovered, setHovered] = useState(false)
  const { tick, setTick, pause } = useBoardClock(!reduceMotion && !hovered)
  const [pinned, setPinned] = useState<string | null>(null)
  const [invited, setInvited] = useState<number[]>(() => teams.map(() => 0))

  // The clock moving on drops a pinned member
  useEffect(() => setPinned(null), [tick])

  const board = getBoard(width, height)
  const team = Math.floor(tick / TEAM_TICKS) % teams.length
  const cellCount = board.columns * board.rows
  const roster = ROSTERS[team]
  const order = shuffledCells(cellCount, team + 1)
  const base = Math.min(roster.length - INVITE_ROOM, Math.round(cellCount * FILL))
  const shown = Math.min(roster.length, cellCount, base + invited[team])
  const members: PlacedMember[] = roster.slice(0, shown).map((member, index) => ({ ...member, index }))
  const placed = new Map(order.slice(0, shown).map((cell, index) => [cell, members[index]]))
  const canInvite = shown < Math.min(roster.length, cellCount)

  const spotlight =
    members.find(member => member.name === pinned) ??
    members[((tick % TEAM_TICKS) * 3 + team) % Math.max(1, members.length)]

  const selectTeam = (next: number) => {
    setTick(next * TEAM_TICKS)
    pause()
  }

  const invite = () => {
    setInvited(prev => prev.map((count, index) => (index === team ? count + 1 : count)))
    pause()
  }

  const showNames = board.tile.height >= TILE_NAME_MIN_HEIGHT

  const grid = (
    <div
      className='grid shrink-0 gap-3'
      style={{
        gridTemplateColumns: `repeat(${board.columns}, ${board.tile.width}px)`,
        gridAutoRows: board.tile.height
      }}
    >
      {Array.from({ length: cellCount }, (_, cell) => {
        const member = placed.get(cell)
        const lit = !!member && member === spotlight
        const wave = ((cell % board.columns) + Math.floor(cell / board.columns)) * 0.035

        return (
          <div
            key={cell}
            onMouseEnter={() => member && setPinned(member.name)}
            onClick={() => {
              if (!member) return
              setPinned(member.name)
              pause()
            }}
            className={cn(
              'grid place-content-center rounded-xl border transition-all duration-300',
              member && 'bg-card cursor-pointer shadow-sm hover:shadow-xl',
              lit && 'ring-primary ring-offset-card ring-2 ring-offset-2'
            )}
          >
            <AnimatePresence mode='wait'>
              {member && (
                <motion.div
                  key={`${team}-${member.name}`}
                  className='flex max-w-full flex-col items-center gap-1.5'
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.4, ease: [0.44, 1.24, 0.84, 1.12], delay: reduceMotion ? 0 : wave }}
                >
                  <MemberAvatar member={member} className='size-14 text-base' dot='size-3.5' />
                  {showNames && (
                    <span className='max-w-full truncate px-1 text-xs leading-4 font-medium'>
                      {member.name.split(' ')[0]}
                    </span>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )
      })}
    </div>
  )

  return (
    <div
      className={cn('flex size-full shrink-0 items-center justify-center', board.stacked && 'flex-col')}
      style={{
        padding: PADDING,
        gap: PANEL_GAP,
        ...(board.scale < 1 && { width: width / board.scale, height: height / board.scale, scale: board.scale })
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {grid}
      <div className='shrink-0' style={{ width: board.panel.width, height: board.panel.height }}>
        <TeamCard
          tabsId={tabsId}
          team={team}
          members={members}
          spotlight={spotlight}
          canInvite={canInvite}
          height={board.panel.height}
          onSelectTeam={selectTeam}
          onInvite={invite}
        />
      </div>
    </div>
  )
}

const useSlotSize = () => {
  const ref = useRef<HTMLDivElement>(null)
  const [slot, setSlot] = useState({ width: 0, height: 0 })

  useEffect(() => {
    const element = ref.current

    if (!element) return

    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect

      setSlot(prev => (prev.width === width && prev.height === height ? prev : { width, height }))
    })

    observer.observe(element)

    return () => observer.disconnect()
  }, [])

  return { ref, slot }
}

const TeamIllustration = () => {
  const { ref, slot } = useSlotSize()
  const extended = slot.width >= WIDE_MIN_WIDTH || slot.height >= TALL_MIN_HEIGHT

  // The original is 394px tall; in a shorter slot it is scaled down (and laid out wider, so it still fills the width)
  const scale = slot.height ? Math.min(1, slot.height / ORIGINAL_HEIGHT) : 1

  return (
    <div ref={ref} className='relative flex size-full items-center justify-center'>
      {extended ? (
        <TeamBoard width={slot.width} height={slot.height} />
      ) : (
        <div
          className='flex shrink-0 justify-center'
          style={{ width: slot.width || undefined, height: ORIGINAL_HEIGHT * scale }}
        >
          <div
            className='flex shrink-0 justify-center'
            style={{ width: (slot.width || 384) / scale, scale, transformOrigin: 'top center' }}
          >
            <OriginalTeamGrid />
          </div>
        </div>
      )}
    </div>
  )
}

export type BentoCardProps = {
  title: string
  description: string
  illustrationPosition?: 'top' | 'bottom'
  className?: string
}

const BentoCard = ({ title, description, illustrationPosition = 'top', className }: BentoCardProps) => {
  const illustrationSlot = (
    <div className='flex min-h-0 flex-1 overflow-hidden'>
      <TeamIllustration />
    </div>
  )

  return (
    <Card className={cn('size-full min-h-0 overflow-hidden', className)}>
      <CardContent className='flex h-full min-h-0 flex-col gap-6'>
        {illustrationPosition === 'top' && illustrationSlot}
        <div className='flex shrink-0 flex-col gap-2'>
          <CardTitle className='text-lg font-semibold'>{title}</CardTitle>
          <CardDescription className='text-sm'>{description}</CardDescription>
        </div>
        {illustrationPosition === 'bottom' && illustrationSlot}
      </CardContent>
    </Card>
  )
}

export default BentoCard
