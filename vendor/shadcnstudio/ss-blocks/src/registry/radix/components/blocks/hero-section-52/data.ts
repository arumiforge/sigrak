// React Imports
import { useCallback, useSyncExternalStore } from 'react'

export const BRAND = {
  name: 'GoRide',
  href: '#'
}

export const NAV = {
  links: [
    { label: 'Ride', href: '#ride' },
    { label: 'Drive', href: '#drive' },
    { label: 'Cities', href: '#cities' },
    { label: 'Safety', href: '#safety' },
    { label: 'Help', href: '#help' }
  ],
  signIn: { label: 'Log in', href: '#login' },
  cta: { label: 'Get the app', hover: 'Download free', href: '#download' }
}

export const COPY = {
  // The first line stays; the second, in the brand yellow, changes word by word through these
  headline: 'The city,',
  phrases: ['in your hand.', 'at your door.', 'on your time.', 'in 3 minutes.'],

  // Seconds each phrase stays before the next rolls in
  phraseEvery: 2.8,
  lede: 'See the rides around you live. Tap anywhere on the city to set where you are going, then hold to book.',

  primary: { label: 'Get the app', hover: 'Download free', href: '#download' },
  secondary: { label: 'Drive with GoRide', href: '#drive' },
  stores: [
    { id: 'ios', label: 'App Store', href: '#ios' },
    { id: 'android', label: 'Google Play', href: '#android' }
  ],
  rating: '4.8',
  ratingNote: 'from 10,000+ riders',

  // Shown beside the rating: a second figure riders care about
  stat: { value: '3 min', label: 'avg pickup' },

  riders: [
    {
      name: 'Emily',
      src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-74.png?width=72&height=72&format=auto'
    },
    {
      name: 'Marcus',
      src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-75.png?width=72&height=72&format=auto'
    },
    { name: 'Ava', src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-76.png?width=72&height=72&format=auto' },
    {
      name: 'Daniel',
      src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-77.png?width=72&height=72&format=auto'
    }
  ]
}

// The live ticker above the headline: the city rotates and its count of rides on the road ticks
export const LIVE = {
  cities: [
    { name: 'San Francisco', rides: 1284 },
    { name: 'New York', rides: 2932 },
    { name: 'Chicago', rides: 1710 },
    { name: 'Austin', rides: 846 },
    { name: 'Seattle', rides: 1170 }
  ],

  // Seconds per city
  every: 3.2
}

export const CITY = {
  spacing: 46,
  spacingSmall: 38,

  // One block on screens 1800px and wider, so the city does not shrink into a fine grid
  spacingLarge: 58,
  angle: -12,

  // Every fourth street is a wide avenue
  avenueEvery: 4,

  // Where the grid is centred, as a fraction of the panel's height
  centerY: 0.55,

  // Written along the avenues, the way a printed city map names its main roads
  roads: ['Market St', 'Broadway', '5th Ave', 'Lake Ave', 'Park Ave', 'Main St', 'Mission St'],

  districts: [
    { name: 'Old Town', x: 0.55, y: 0.26 },
    { name: 'Harbor', x: 0.87, y: 0.2 },
    { name: 'Market Square', x: 0.66, y: 0.56 },
    { name: 'Riverside', x: 0.91, y: 0.66 },
    { name: 'Tech Park', x: 0.5, y: 0.84 },
    { name: 'Airport Road', x: 0.8, y: 0.93 }
  ],

  // Green blocks, as a fraction of the panel; each covers two blocks
  parks: [
    { x: 0.6, y: 0.4 },
    { x: 0.84, y: 0.82 },
    { x: 0.44, y: 0.62 },
    { x: 0.74, y: 0.12 }
  ]
}

// How much bigger the street looks through the phone than on the page
export const LENS = {
  zoom: 1.45,

  // Height of the pickup pin on the phone's screen, as a fraction of the screen
  pinY: 0.43
}

export const CARS = {
  // Vehicles in the city, shared out in turn between the ride types
  count: 12,

  // Blocks per second: cruising, and on the way to a pickup
  cruise: 0.9,
  dispatch: 2.4,

  // Minutes the app shows per block of distance
  minutesPerBlock: 0.45,

  // Cars within this many blocks of the pin count as nearby
  nearby: 6
}

// Ride types in the phone, each with its own vehicles in the city; `price` scales the Standard fare
export const RIDES = [
  { id: 'car', label: 'Standard', price: 1, vehicle: 'White Toyota Camry' },
  { id: 'xl', label: 'XL', price: 1.45, vehicle: 'Black Chevy Suburban' },
  { id: 'bike', label: 'Bike', price: 0.5, vehicle: 'E-bike' }
]

// The Standard fare for a trip in dollars: a base plus a rate per block, and the trip's minutes per block
export const FARE = {
  base: 4.5,
  perBlock: 0.85,
  minutesPerBlock: 0.6
}

export const CURRENCY = { locale: 'en-US', code: 'USD' }

export const DRIVER = {
  name: 'Marcus Reed',
  initials: 'MR',
  rating: '4.9',
  trips: '2,140 trips',
  plate: '8KZR 214',

  // The PIN a rider reads out at pickup, so they get into the right car
  pin: '4821'
}

export const PAYMENT = { method: 'Apple Pay', note: 'Personal · Pay after ride' }

export const BOOKING = {
  // 'Finding your driver' before a car is assigned, seconds
  search: 1.2,

  // How long 'Your ride is here' holds before the trip starts, and the drop-off message before it all resets
  pickup: 1.8,
  hold: 3.5,

  // How long the Book button has to be held, seconds
  press: 0.7
}

// The app's splash screen shows on the phone as it lands, then fades into the live map, seconds
export const SPLASH = {
  // Full screen first, then it closes down onto the phone's screen and fades into the live map
  hold: 1.7,
  shrink: 0.9,
  fade: 0.45,
  tagline: 'Your ride. Your way.',

  // Below tablet the phone sits under the fold, so the splash is skipped and the hero comes straight in
  skip: '(max-width: 767px)'
}

// When the hero's own entrances start, so they play just as the splash lands in the phone, seconds
export const INTRO_AT = SPLASH.hold + SPLASH.shrink * 0.6

export const EASE_OUT = [0.22, 1, 0.36, 1] as const

export type NodeType = { i: number; j: number }

export type PointType = { x: number; y: number }

export type CarType = {

  // Which ride type this vehicle is: car, auto or bike
  kind: string
  from: NodeType
  to: NodeType

  // How far along from → to, 0–1; every leg is one block between two crossings
  t: number

  // Direction on screen, radians
  heading: number
  queue: NodeType[]
}

export const createCity = (width: number, height: number, spacing: number) => {
  const angle = (CITY.angle * Math.PI) / 180
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  const center = { x: width / 2, y: height * CITY.centerY }
  const reach = Math.ceil(Math.hypot(width, height) / spacing / 2) + 2

  const toWorld = (i: number, j: number): PointType => ({
    x: center.x + i * spacing * cos - j * spacing * sin,
    y: center.y + i * spacing * sin + j * spacing * cos
  })

  const nearestNode = (x: number, y: number): NodeType => {
    const dx = x - center.x
    const dy = y - center.y

    return { i: Math.round((dx * cos + dy * sin) / spacing), j: Math.round((-dx * sin + dy * cos) / spacing) }
  }

  const inside = (node: NodeType, margin = spacing) => {
    const p = toWorld(node.i, node.j)

    return p.x > -margin && p.x < width + margin && p.y > -margin && p.y < height + margin
  }

  // The district whose name sits nearest a point
  const districtAt = (x: number, y: number) =>
    CITY.districts.reduce((best, item) =>
      Math.hypot(item.x * width - x, item.y * height - y) < Math.hypot(best.x * width - x, best.y * height - y)
        ? item
        : best
    ).name

  return { width, height, spacing, angle, center, reach, toWorld, nearestNode, inside, districtAt }
}

export type CityType = ReturnType<typeof createCity>

const STEPS = [
  { i: 1, j: 0 },
  { i: -1, j: 0 },
  { i: 0, j: 1 },
  { i: 0, j: -1 }
]

const same = (a: NodeType, b: NodeType) => a.i === b.i && a.j === b.j

// Every crossing from a to b along the grid, a excluded and b included, along i first
export const walk = (a: NodeType, b: NodeType) => {
  const steps: NodeType[] = []
  const cursor = { ...a }

  while (cursor.i !== b.i) {
    cursor.i += Math.sign(b.i - cursor.i)
    steps.push({ ...cursor })
  }

  while (cursor.j !== b.j) {
    cursor.j += Math.sign(b.j - cursor.j)
    steps.push({ ...cursor })
  }

  return steps
}

export const createFleet = (city: CityType) => {
  const cars: CarType[] = []

  const state = {
    assigned: -1,

    // Where the assigned car is heading: the pickup, then the drop-off
    target: null as NodeType | null,

    // Blocks left to drive to the target, and the leg's full length, for progress bars
    left: 0,
    total: 0,
    arrived: false
  }

  const randomNode = (): NodeType => {
    for (let k = 0; k < 80; k++) {
      const node = {
        i: Math.floor(Math.random() * city.reach * 2) - city.reach,
        j: Math.floor(Math.random() * city.reach * 2) - city.reach
      }

      if (city.inside(node, -city.spacing)) return node
    }

    return { i: 0, j: 0 }
  }

  const roam = (car: CarType) => {
    const back = { i: car.from.i - car.to.i, j: car.from.j - car.to.j }

    const options = STEPS.filter(step => !(step.i === back.i && step.j === back.j))
      .map(step => ({ i: car.to.i + step.i, j: car.to.j + step.j }))
      .filter(node => city.inside(node, -city.spacing * 0.5))

    return options.length ? options[Math.floor(Math.random() * options.length)] : { ...car.from }
  }

  for (let k = 0; k < CARS.count; k++) {
    const from = randomNode()
    const step = STEPS[Math.floor(Math.random() * 4)]
    const to = { i: from.i + step.i, j: from.j + step.j }

    cars.push({ kind: RIDES[k % RIDES.length].id, from, to, t: Math.random(), heading: 0, queue: [] })
  }

  const position = (car: CarType): PointType => {
    const a = city.toWorld(car.from.i, car.from.j)
    const b = city.toWorld(car.to.i, car.to.j)

    return { x: a.x + (b.x - a.x) * car.t, y: a.y + (b.y - a.y) * car.t }
  }

  // Blocks by road from a car to a crossing
  const distance = (car: CarType, node: NodeType) =>
    1 - car.t + Math.abs(node.i - car.to.i) + Math.abs(node.j - car.to.j)

  // The closest vehicle by road, of one ride type when a kind is given
  const nearest = (node: NodeType, kind?: string) => {
    let best = { index: -1, blocks: Infinity }

    cars.forEach((car, index) => {
      if (kind && car.kind !== kind) return

      const blocks = distance(car, node)

      if (blocks < best.blocks) best = { index, blocks }
    })

    return best
  }

  const countNear = (node: NodeType, blocks: number) => cars.filter(car => distance(car, node) <= blocks).length

  const dispatch = (node: NodeType, kind?: string) => {
    const { index } = nearest(node, kind)

    if (index < 0) return

    const car = cars[index]

    car.queue = walk(car.to, node)
    state.assigned = index
    state.target = node
    state.left = distance(car, node)
    state.total = state.left

    // Arrival is left to step(), which only calls it once the car is actually on the crossing
    state.arrived = false
  }

  // Sends the assigned car on from where it has stopped, for the trip to the drop-off
  const driveTo = (node: NodeType) => {
    if (state.assigned < 0) return

    const car = cars[state.assigned]

    car.queue = walk(car.from, node)
    car.to = car.queue.shift() ?? { ...car.from }
    car.t = 0
    state.target = node
    state.arrived = same(car.from, node)
    state.left = distance(car, node)
    state.total = state.left
  }

  // Puts the assigned car straight onto its target, for reduced motion where nothing drives
  const finish = () => {
    if (state.assigned < 0 || !state.target) return

    const car = cars[state.assigned]

    car.from = { ...state.target }
    car.to = { ...state.target }
    car.t = 0
    car.queue = []
    state.left = 0
    state.arrived = true
  }

  const release = () => {
    if (state.assigned >= 0) cars[state.assigned].queue = []
    state.assigned = -1
    state.target = null
    state.left = 0
    state.total = 0
    state.arrived = false
  }

  // The route still to drive, from the car to its target, as points on the page
  const route = (): PointType[] => {
    if (state.assigned < 0 || !state.target) return []

    const car = cars[state.assigned]

    return [position(car), ...[car.to, ...car.queue].map(node => city.toWorld(node.i, node.j))]
  }

  const step = (dt: number) => {
    cars.forEach((car, index) => {
      const assigned = index === state.assigned

      if (assigned && state.arrived) return

      let move = (assigned ? CARS.dispatch : CARS.cruise) * dt

      while (move > 0) {
        const remaining = 1 - car.t

        if (move < remaining) {
          car.t += move
          move = 0
        } else {
          move -= remaining
          car.from = car.to
          car.t = 0

          const next = car.queue.shift()

          if (next) {
            car.to = next
          } else if (assigned) {
            car.to = { ...car.from }
            state.arrived = true
            move = 0
          } else {
            car.to = roam(car)
          }
        }
      }

      const a = city.toWorld(car.from.i, car.from.j)
      const b = city.toWorld(car.to.i, car.to.j)

      if (!same(car.from, car.to)) {
        const target = Math.atan2(b.y - a.y, b.x - a.x)
        const turn = Math.atan2(Math.sin(target - car.heading), Math.cos(target - car.heading))

        car.heading += turn * Math.min(1, dt * 10)
      }
    })

    if (state.assigned >= 0 && state.target) {
      state.left = state.arrived ? 0 : distance(cars[state.assigned], state.target)
    }
  }

  return { cars, state, position, nearest, countNear, dispatch, driveTo, finish, release, route, step }
}

export type FleetType = ReturnType<typeof createFleet>

export const DISPLAY = 'font-[family-name:"Inter_Tight","Inter",ui-sans-serif,system-ui,sans-serif]'

export const SANS = 'font-[family-name:"Inter",ui-sans-serif,system-ui,sans-serif]'

export const EASE = 'ease-[cubic-bezier(0.22,1,0.36,1)]'

export const FOCUS =
  'focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-[color-mix(in_srgb,var(--foreground)_45%,transparent)]'

export const FRAME = 'px-3 sm:px-4 lg:px-5'

export const INSET = 'px-5 sm:px-8 lg:px-14'

export const CONTAINER = 'mx-auto w-full max-w-(--gr-max)'

// False on the server, so the first client render matches it
export const useMediaQuery = (query: string) => {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query)

      list.addEventListener('change', onChange)

      return () => list.removeEventListener('change', onChange)
    },
    [query]
  )

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false
  )
}
