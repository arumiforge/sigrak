export type VehicleType = 'truck' | 'motorcycle'

export type VehicleTrackingStatus = 'on_route' | 'delayed' | 'completed' | 'idle'

export type VehicleStop = {
  id: string
  label: string
  lat: number
  lng: number
  completed: boolean
}

export type Vehicle = {
  id: string
  type: VehicleType
  driverName: string
  trackingStatus: VehicleTrackingStatus
  lat: number
  lng: number
  path: [number, number][]
  stops: VehicleStop[]
  stopsCompleted: number
  stopsTotal: number
  etaAt?: string
  delayMinutes?: number
  distanceRemainingKm?: number
  nextStopLabel?: string
  currentLocationLabel?: string
}

export const STATUS_LABELS: Record<VehicleTrackingStatus, string> = {
  on_route: 'On Route',
  delayed: 'Delayed',
  completed: 'Finished',
  idle: 'Idle'
}

export const STATUS_COLORS: Record<VehicleTrackingStatus, string> = {
  on_route: '#0284c7',
  delayed: '#d97706',
  completed: '#16a34a',
  idle: '#6b7280'
}

export const STATUS_BADGE_CLASSES: Record<VehicleTrackingStatus, string> = {
  on_route: 'bg-primary text-primary-foreground',
  delayed: 'bg-amber-100 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
  completed: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
  idle: 'bg-muted text-muted-foreground'
}

export const VEHICLE_STATUS_OPTIONS: { label: string; value: VehicleTrackingStatus | 'all' }[] = [
  { label: 'All statuses', value: 'all' },
  { label: 'On route', value: 'on_route' },
  { label: 'Delayed', value: 'delayed' },
  { label: 'Finished', value: 'completed' },
  { label: 'Idle / Standby', value: 'idle' }
]

export function getVehicleEta(vehicle: Vehicle) {
  if (!vehicle.etaAt) return '—'

  return new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }).format(
    new Date(vehicle.etaAt)
  )
}

export const vehicles: Vehicle[] = [
  {
    id: 'TRK-208',
    type: 'truck',
    driverName: 'Ethan Brooks',
    trackingStatus: 'delayed',
    lat: 40.7525,
    lng: -73.876,
    path: [
      [40.7644, -73.9235],
      [40.7644, -73.914],
      [40.7615, -73.914],
      [40.7615, -73.904],
      [40.759, -73.904],
      [40.759, -73.895],
      [40.7557, -73.8831],
      [40.7557, -73.876],
      [40.7525, -73.876],
      [40.7525, -73.87],
      [40.7498, -73.8648]
    ],
    stops: [
      { id: 'trk-208-s1', label: 'Astoria, Queens', lat: 40.7644, lng: -73.9235, completed: true },
      { id: 'trk-208-s2', label: 'Jackson Heights, Queens', lat: 40.7557, lng: -73.8831, completed: true },
      { id: 'trk-208-s3', label: 'Roosevelt Ave, Corona', lat: 40.7498, lng: -73.8648, completed: false }
    ],
    stopsCompleted: 2,
    stopsTotal: 6,
    etaAt: '2026-09-18T10:25:00',
    delayMinutes: 25,
    distanceRemainingKm: 12.3,
    nextStopLabel: 'Roosevelt Ave, Corona'
  },
  {
    id: 'TRK-115',
    type: 'truck',
    driverName: 'Olivia Reed',
    trackingStatus: 'delayed',
    lat: 40.819,
    lng: -73.93,
    path: [
      [40.8116, -73.9465],
      [40.8116, -73.94],
      [40.815, -73.94],
      [40.815, -73.934],
      [40.819, -73.934],
      [40.819, -73.93],
      [40.823, -73.93],
      [40.823, -73.9262],
      [40.8296, -73.9262]
    ],
    stops: [
      { id: 'trk-115-s1', label: 'Harlem, Manhattan', lat: 40.8116, lng: -73.9465, completed: true },
      { id: 'trk-115-s2', label: 'Grand Concourse, Bronx', lat: 40.8296, lng: -73.9262, completed: false }
    ],
    stopsCompleted: 1,
    stopsTotal: 4,
    etaAt: '2026-09-18T11:10:00',
    delayMinutes: 40,
    distanceRemainingKm: 8.7,
    nextStopLabel: 'Grand Concourse, Bronx'
  },
  {
    id: 'VAN-022',
    type: 'truck',
    driverName: 'Eddie Wang',
    trackingStatus: 'delayed',
    lat: 40.826,
    lng: -73.922,
    path: [
      [40.8296, -73.9262],
      [40.8296, -73.922],
      [40.826, -73.922],
      [40.826, -73.9184],
      [40.8225, -73.9184]
    ],
    stops: [{ id: 'van-022-s1', label: 'Grand Concourse, Bronx', lat: 40.8225, lng: -73.9184, completed: false }],
    stopsCompleted: 3,
    stopsTotal: 5,
    etaAt: '2026-09-18T10:48:00',
    delayMinutes: 18,
    distanceRemainingKm: 4.1,
    nextStopLabel: 'Grand Concourse, Bronx'
  },
  {
    id: 'VAN-014',
    type: 'truck',
    driverName: 'Maya Chen',
    trackingStatus: 'on_route',
    lat: 40.7481,
    lng: -73.955,
    path: [
      [40.7527, -73.9772],
      [40.7527, -73.97],
      [40.75, -73.97],
      [40.75, -73.963],
      [40.7481, -73.9614],
      [40.7481, -73.955],
      [40.746, -73.955],
      [40.746, -73.9485],
      [40.7447, -73.9485]
    ],
    stops: [
      { id: 'van-014-s1', label: 'Midtown, Manhattan', lat: 40.7527, lng: -73.9772, completed: true },
      { id: 'van-014-s2', label: 'Jackson Ave, Long Island City', lat: 40.7447, lng: -73.9485, completed: false }
    ],
    stopsCompleted: 1,
    stopsTotal: 3,
    etaAt: '2026-09-18T09:32:00',
    distanceRemainingKm: 5.6,
    nextStopLabel: 'Jackson Ave, Long Island City'
  },
  {
    id: 'BIKE-028',
    type: 'motorcycle',
    driverName: 'Riley Kim',
    trackingStatus: 'on_route',
    lat: 40.6605,
    lng: -74.002,
    path: [
      [40.6782, -73.9819],
      [40.6782, -73.988],
      [40.67, -73.988],
      [40.67, -73.994],
      [40.6605, -73.9958],
      [40.6605, -74.002],
      [40.653, -74.002],
      [40.653, -74.0089],
      [40.6459, -74.0089]
    ],
    stops: [
      { id: 'bike-028-s1', label: 'Park Slope, Brooklyn', lat: 40.6782, lng: -73.9819, completed: true },
      { id: 'bike-028-s2', label: '3rd Ave, Sunset Park', lat: 40.6459, lng: -74.0089, completed: false }
    ],
    stopsCompleted: 2,
    stopsTotal: 3,
    etaAt: '2026-09-18T09:45:00',
    distanceRemainingKm: 1.8,
    nextStopLabel: '3rd Ave, Sunset Park'
  },
  {
    id: 'TRK-301',
    type: 'truck',
    driverName: 'Sofia Martinez',
    trackingStatus: 'completed',
    lat: 40.7075,
    lng: -73.955,
    path: [
      [40.6892, -73.9442],
      [40.6892, -73.95],
      [40.695, -73.95],
      [40.695, -73.955],
      [40.702, -73.955],
      [40.702, -73.9571],
      [40.7081, -73.9571]
    ],
    stops: [
      { id: 'trk-301-s1', label: 'Bed-Stuy, Brooklyn', lat: 40.6892, lng: -73.9442, completed: true },
      { id: 'trk-301-s2', label: 'Williamsburg, Brooklyn', lat: 40.7081, lng: -73.9571, completed: true }
    ],
    stopsCompleted: 5,
    stopsTotal: 5,
    etaAt: '2026-09-18T08:55:00',
    distanceRemainingKm: 0,
    nextStopLabel: 'Williamsburg, Brooklyn'
  },
  {
    id: 'BIKE-011',
    type: 'motorcycle',
    driverName: 'Noah Patel',
    trackingStatus: 'idle',
    lat: 40.7306,
    lng: -73.9866,
    path: [],
    stops: [],
    stopsCompleted: 0,
    stopsTotal: 0,
    currentLocationLabel: 'Union Square, Manhattan'
  },
  {
    id: 'TRK-142',
    type: 'truck',
    driverName: 'Grace Lee',
    trackingStatus: 'idle',
    lat: 40.7484,
    lng: -73.9857,
    path: [],
    stops: [],
    stopsCompleted: 0,
    stopsTotal: 0,
    currentLocationLabel: 'Depot — 5th Ave, Manhattan'
  },
  {
    id: 'TRK-050',
    type: 'truck',
    driverName: 'James Cole',
    trackingStatus: 'on_route',
    lat: 40.751,
    lng: -73.998,
    path: [
      [40.7549, -73.984],
      [40.7549, -73.994],
      [40.751, -73.994],
      [40.751, -74.0014],
      [40.7465, -74.0014]
    ],
    stops: [
      { id: 'trk-050-s1', label: 'Midtown, Manhattan', lat: 40.7549, lng: -73.984, completed: true },
      { id: 'trk-050-s2', label: 'Chelsea, Manhattan', lat: 40.7465, lng: -74.0014, completed: false }
    ],
    stopsCompleted: 1,
    stopsTotal: 3,
    etaAt: '2026-09-18T10:05:00',
    distanceRemainingKm: 2.4,
    nextStopLabel: 'Chelsea, Manhattan'
  },
  {
    id: 'VAN-036',
    type: 'truck',
    driverName: 'Ben Osei',
    trackingStatus: 'on_route',
    lat: 40.712,
    lng: -74.0088,
    path: [
      [40.7075, -74.0113],
      [40.7075, -74.009],
      [40.712, -74.009],
      [40.712, -74.0086],
      [40.7163, -74.0086]
    ],
    stops: [
      { id: 'van-036-s1', label: 'Financial District, Manhattan', lat: 40.7075, lng: -74.0113, completed: true },
      { id: 'van-036-s2', label: 'Tribeca, Manhattan', lat: 40.7163, lng: -74.0086, completed: false }
    ],
    stopsCompleted: 2,
    stopsTotal: 4,
    etaAt: '2026-09-18T09:50:00',
    distanceRemainingKm: 1.5,
    nextStopLabel: 'Tribeca, Manhattan'
  },
  {
    id: 'TRK-077',
    type: 'truck',
    driverName: 'Priya Nair',
    trackingStatus: 'on_route',
    lat: 40.732,
    lng: -73.9836,
    path: [
      [40.7265, -73.9815],
      [40.7265, -73.983],
      [40.732, -73.983],
      [40.732, -73.9843],
      [40.7368, -73.9843]
    ],
    stops: [
      { id: 'trk-077-s1', label: 'East Village, Manhattan', lat: 40.7265, lng: -73.9815, completed: true },
      { id: 'trk-077-s2', label: 'Gramercy, Manhattan', lat: 40.7368, lng: -73.9843, completed: false }
    ],
    stopsCompleted: 3,
    stopsTotal: 5,
    etaAt: '2026-09-18T10:15:00',
    distanceRemainingKm: 3.1,
    nextStopLabel: 'Gramercy, Manhattan'
  },
  {
    id: 'BIKE-063',
    type: 'motorcycle',
    driverName: 'Diego Ruiz',
    trackingStatus: 'on_route',
    lat: 40.73,
    lng: -74.005,
    path: [
      [40.7233, -74.003],
      [40.7233, -74.006],
      [40.73, -74.006],
      [40.73, -74.0036],
      [40.7358, -74.0036]
    ],
    stops: [
      { id: 'bike-063-s1', label: 'SoHo, Manhattan', lat: 40.7233, lng: -74.003, completed: true },
      { id: 'bike-063-s2', label: 'West Village, Manhattan', lat: 40.7358, lng: -74.0036, completed: false }
    ],
    stopsCompleted: 1,
    stopsTotal: 2,
    etaAt: '2026-09-18T09:40:00',
    distanceRemainingKm: 0.9,
    nextStopLabel: 'West Village, Manhattan'
  },
  {
    id: 'VAN-091',
    type: 'truck',
    driverName: 'Alina Petrova',
    trackingStatus: 'on_route',
    lat: 40.78,
    lng: -73.977,
    path: [
      [40.7681, -73.9819],
      [40.7681, -73.979],
      [40.78, -73.979],
      [40.78, -73.9754],
      [40.787, -73.9754]
    ],
    stops: [
      { id: 'van-091-s1', label: 'Columbus Circle, Manhattan', lat: 40.7681, lng: -73.9819, completed: true },
      { id: 'van-091-s2', label: 'Upper West Side, Manhattan', lat: 40.787, lng: -73.9754, completed: false }
    ],
    stopsCompleted: 1,
    stopsTotal: 4,
    etaAt: '2026-09-18T10:35:00',
    distanceRemainingKm: 2.9,
    nextStopLabel: 'Upper West Side, Manhattan'
  },
  {
    id: 'TRK-118',
    type: 'truck',
    driverName: 'Marcus Diallo',
    trackingStatus: 'completed',
    lat: 40.744,
    lng: -73.949,
    path: [
      [40.7304, -73.9553],
      [40.7304, -73.951],
      [40.74, -73.951],
      [40.74, -73.9485],
      [40.7447, -73.9485]
    ],
    stops: [
      { id: 'trk-118-s1', label: 'Greenpoint, Brooklyn', lat: 40.7304, lng: -73.9553, completed: true },
      { id: 'trk-118-s2', label: 'Long Island City, Queens', lat: 40.7447, lng: -73.9485, completed: true }
    ],
    stopsCompleted: 4,
    stopsTotal: 4,
    etaAt: '2026-09-18T08:40:00',
    distanceRemainingKm: 0,
    nextStopLabel: 'Long Island City, Queens'
  },
  {
    id: 'BIKE-045',
    type: 'motorcycle',
    driverName: 'Hana Suzuki',
    trackingStatus: 'completed',
    lat: 40.7415,
    lng: -73.99,
    path: [
      [40.744, -73.997],
      [40.744, -73.994],
      [40.7411, -73.994],
      [40.7411, -73.9897]
    ],
    stops: [
      { id: 'bike-045-s1', label: 'Chelsea, Manhattan', lat: 40.744, lng: -73.997, completed: true },
      { id: 'bike-045-s2', label: 'Flatiron, Manhattan', lat: 40.7411, lng: -73.9897, completed: true }
    ],
    stopsCompleted: 2,
    stopsTotal: 2,
    etaAt: '2026-09-18T08:20:00',
    distanceRemainingKm: 0,
    nextStopLabel: 'Flatiron, Manhattan'
  },
  {
    id: 'VAN-102',
    type: 'truck',
    driverName: 'Tomas Novak',
    trackingStatus: 'idle',
    lat: 40.706,
    lng: -74.0086,
    path: [],
    stops: [],
    stopsCompleted: 0,
    stopsTotal: 0,
    currentLocationLabel: 'Wall Street, Manhattan'
  }
]
