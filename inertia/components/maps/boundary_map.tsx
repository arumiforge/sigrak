import { useEffect, useRef, useState } from 'react'
import {
  addProtocol,
  AttributionControl,
  Map as MapLibre,
  NavigationControl,
  setWorkerUrl,
  type ExpressionSpecification,
  type FilterSpecification,
  type LngLatBoundsLike,
  type MapGeoJSONFeature,
  type StyleSpecification,
} from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url'
import { Protocol } from 'pmtiles'
import { fillSteps, type CountLevel, type CountSteps } from '~/components/maps/count_steps'
import { useReducedMotionPreference } from '~/lib/motion_preference'

/**
 * Jawa Tengah boundaries from one PMTiles archive (RS-14, D-437):
 * layers `kabupaten` (z4+, polygons, only to find the regency under the
 * pointer), `kabupaten_garis` (z4+, regency outlines), `kecamatan` (z7+)
 * and `desa` (z10+), and an
 * optional OpenStreetMap basemap extract. Counts arrive already masked
 * by the server ("<5" rule); 0 here means "<5".
 *
 * Three zoom levels (D-493), each with the fills of its own level:
 * zoomed out furthest (below DISTRICT_ZOOM) regency lines and regency
 * totals only; zoomed out (DISTRICT_ZOOM to VILLAGE_ZOOM) district and
 * regency lines with district totals; close up villages.
 *
 * Boundary status (F-035, UU 4/2011 Pasal 16 ayat (2)): only village
 * lines of `Batas Definitif` are solid; the others are dashed and drawn
 * last, over a casing in the background colour, so a solid neighbour
 * does not show through the gaps. Kecamatan and kabupaten lines are
 * made of village lines of mixed status, so below zoom 10 they are
 * dashed too; from zoom 10 the village lines carry the status and the
 * district and regency lines become wide, light bands underneath.
 */

export type MapCounts = {
  villages: Record<string, number>
  districts: Record<string, number>
  regencies: Record<string, number>
}

export type MapRegion = {
  level: 'regency' | 'district' | 'village'
  code: string
  name: string
  status: string | null
  /** The district and regency above a village or district, when on screen. */
  parents: { district?: string; regency?: string }
}

export type MapSelection = { level: MapRegion['level']; code: string; bounds: LngLatBoundsLike }

type Props = {
  boundariesUrl: string
  basemapUrl: string | null
  basemap: boolean
  counts: MapCounts | null
  /** Colour steps from the settings (RS-73); the defaults when absent. */
  countSteps?: CountSteps
  selection: MapSelection | null
  credit: string
  osmCredit: string
  label: string
  onHover: (region: MapRegion | null) => void
  onPick: (region: MapRegion) => void
  onFail: () => void
}

const SOURCE = 'batas'
const BASEMAP = 'dasar'
const DEFINITIVE = 'Batas Definitif'
/**
 * District lines and fills from this zoom; below it only regency lines
 * and fills. The whole province opens below it (35 regencies, on a
 * phone and in the desktop frame); one step in on a desktop, two on a
 * phone, show the 576 districts, which below z8 run together into a
 * grey tangle.
 */
const DISTRICT_ZOOM = 8
/** Village fills from this zoom; district fills below it. */
const VILLAGE_ZOOM = 10
/** Village lines (with their status) from this zoom. */
const LINE_ZOOM = 10

/** No colour without a count; "<5" (0) and 1–4 share the first step. */
function fillColor(level: CountLevel, steps?: CountSteps): ExpressionSpecification {
  const [first, ...rest] = fillSteps(level, steps)
  const step: ExpressionSpecification = ['step', ['feature-state', 'count'], first, ...rest]
  return ['case', ['==', ['feature-state', 'count'], null], 'rgba(0, 0, 0, 0)', step]
}

const definitive: FilterSpecification = ['==', ['get', 'status'], DEFINITIVE]
const provisional: FilterSpecification = ['!=', ['get', 'status'], DEFINITIVE]
const highlighted: ExpressionSpecification = [
  'any',
  ['boolean', ['feature-state', 'selected'], false],
  ['boolean', ['feature-state', 'hover'], false],
]

let protocolAdded = false

function absolute(url: string) {
  return `pmtiles://${new URL(url, window.location.href).href}`
}

function colors() {
  const css = getComputedStyle(document.documentElement)
  const read = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback
  return {
    background: read('--card', '#ffffff'),
    line: read('--foreground', '#1c1c1e'),
    muted: read('--muted-foreground', '#636366'),
    primary: read('--primary', '#0068db'),
  }
}

function buildStyle(props: Props): StyleSpecification {
  const c = colors()
  const lineDash: ExpressionSpecification = ['literal', [3, 2]]
  const style: StyleSpecification = {
    version: 8,
    sources: {
      [SOURCE]: {
        type: 'vector',
        url: absolute(props.boundariesUrl),
        promoteId: 'code',
        attribution: props.credit,
      },
    },
    layers: [{ id: 'background', type: 'background', paint: { 'background-color': c.background } }],
  }

  if (props.basemapUrl) {
    style.sources[BASEMAP] = {
      type: 'vector',
      url: absolute(props.basemapUrl),
      attribution: props.osmCredit,
    }
    const visibility = props.basemap ? 'visible' : 'none'
    style.layers.push(
      {
        id: 'basemap-water-bg',
        type: 'background',
        layout: { visibility },
        paint: { 'background-color': '#cfe3f1' },
      },
      {
        'id': 'basemap-earth',
        'type': 'fill',
        'source': BASEMAP,
        'source-layer': 'earth',
        'layout': { visibility },
        'paint': { 'fill-color': '#f4f2ec' },
      },
      {
        'id': 'basemap-water',
        'type': 'fill',
        'source': BASEMAP,
        'source-layer': 'water',
        'layout': { visibility },
        'paint': { 'fill-color': '#cfe3f1' },
      },
      {
        'id': 'basemap-roads',
        'type': 'line',
        'source': BASEMAP,
        'source-layer': 'roads',
        'filter': ['in', ['get', 'kind'], ['literal', ['highway', 'major_road']]],
        'layout': { visibility, 'line-join': 'round' },
        'paint': {
          'line-color': '#c9bfa8',
          'line-width': ['interpolate', ['linear'], ['zoom'], 6, 0.4, 12, 2],
        },
      }
    )
  }

  style.layers.push(
    // Counts per level: regencies zoomed out furthest, districts zoomed
    // out, villages close up. The regency and district fills stay
    // (invisible) when closer, for the names under the pointer.
    {
      'id': 'kabupaten-fill',
      'type': 'fill',
      'source': SOURCE,
      'source-layer': 'kabupaten',
      'paint': {
        'fill-color': fillColor('regency', props.countSteps),
        'fill-opacity': ['step', ['zoom'], 0.8, DISTRICT_ZOOM, 0],
      },
    },
    {
      'id': 'kecamatan-fill',
      'type': 'fill',
      'source': SOURCE,
      'source-layer': 'kecamatan',
      'paint': {
        'fill-color': fillColor('district', props.countSteps),
        'fill-opacity': ['step', ['zoom'], 0, DISTRICT_ZOOM, 0.8, VILLAGE_ZOOM, 0],
      },
    },
    {
      'id': 'desa-fill',
      'type': 'fill',
      'source': SOURCE,
      'source-layer': 'desa',
      'minzoom': VILLAGE_ZOOM,
      'paint': { 'fill-color': fillColor('village', props.countSteps), 'fill-opacity': 0.75 },
    },
    // Zoomed out: district lines (not when zoomed out furthest) and
    // regency lines, dashed (their status is mixed).
    {
      'id': 'kecamatan-line-far',
      'type': 'line',
      'source': SOURCE,
      'source-layer': 'kecamatan',
      'minzoom': DISTRICT_ZOOM,
      'maxzoom': LINE_ZOOM,
      'paint': { 'line-color': c.muted, 'line-width': 0.8, 'line-dasharray': lineDash },
    },
    {
      'id': 'kabupaten-line-far',
      'type': 'line',
      'source': SOURCE,
      'source-layer': 'kabupaten_garis',
      'maxzoom': LINE_ZOOM,
      'paint': { 'line-color': c.line, 'line-width': 1.4, 'line-dasharray': lineDash },
    },
    // Close up: districts and regencies as light bands under the village lines.
    {
      'id': 'kecamatan-band',
      'type': 'line',
      'source': SOURCE,
      'source-layer': 'kecamatan',
      'minzoom': LINE_ZOOM,
      'paint': { 'line-color': c.muted, 'line-width': 5, 'line-opacity': 0.25 },
    },
    {
      'id': 'kabupaten-band',
      'type': 'line',
      'source': SOURCE,
      'source-layer': 'kabupaten_garis',
      'minzoom': LINE_ZOOM,
      'paint': { 'line-color': c.line, 'line-width': 9, 'line-opacity': 0.2 },
    },
    // Village lines with their status: solid, then casing, then dashed.
    {
      'id': 'desa-line-definitive',
      'type': 'line',
      'source': SOURCE,
      'source-layer': 'desa',
      'minzoom': LINE_ZOOM,
      'filter': definitive,
      'paint': { 'line-color': c.line, 'line-width': 1.2 },
    },
    {
      'id': 'desa-line-casing',
      'type': 'line',
      'source': SOURCE,
      'source-layer': 'desa',
      'minzoom': LINE_ZOOM,
      'filter': provisional,
      'paint': { 'line-color': c.background, 'line-width': 1.6 },
    },
    {
      'id': 'desa-line-provisional',
      'type': 'line',
      'source': SOURCE,
      'source-layer': 'desa',
      'minzoom': LINE_ZOOM,
      'filter': provisional,
      'paint': { 'line-color': c.line, 'line-width': 1.2, 'line-dasharray': lineDash },
    },
    // Hover and the picked region.
    ...(['kabupaten_garis', 'kecamatan', 'desa'] as const).map((layer) => ({
      'id': `${layer}-highlight`,
      'type': 'line' as const,
      'source': SOURCE,
      'source-layer': layer,
      'paint': {
        'line-color': c.primary,
        'line-width': ['case', highlighted, 3, 0] as ExpressionSpecification,
      },
    }))
  )
  return style
}

const LAYER_OF = { regency: 'kabupaten_garis', district: 'kecamatan', village: 'desa' } as const

function regionAt(map: MapLibre, point: { x: number; y: number }): MapRegion | null {
  const features = map.queryRenderedFeatures([point.x, point.y], {
    layers: ['kabupaten-fill', 'kecamatan-fill', 'desa-fill'],
  })
  const find = (layer: string) =>
    features.find((feature: MapGeoJSONFeature) => feature.sourceLayer === layer)
  const village = find('desa')
  const district = find('kecamatan')
  const regency = find('kabupaten')
  const name = (feature: MapGeoJSONFeature | undefined) =>
    feature ? String(feature.properties.name) : undefined
  const zoom = map.getZoom()
  if (village && zoom >= VILLAGE_ZOOM) {
    return {
      level: 'village',
      code: String(village.properties.code),
      name: String(village.properties.name),
      status: String(village.properties.status),
      parents: { district: name(district), regency: name(regency) },
    }
  }
  if (district && zoom >= DISTRICT_ZOOM) {
    return {
      level: 'district',
      code: String(district.properties.code),
      name: String(district.properties.name),
      status: null,
      parents: { regency: name(regency) },
    }
  }
  if (regency) {
    return {
      level: 'regency',
      code: String(regency.properties.code),
      name: String(regency.properties.name),
      status: null,
      parents: {},
    }
  }
  return null
}

export default function BoundaryMap(props: Props) {
  const container = useRef<HTMLDivElement>(null)
  const mapRef = useRef<MapLibre | null>(null)
  const [loaded, setLoaded] = useState(false)
  const hovered = useRef<{ layer: string; code: string } | null>(null)
  const selected = useRef<{ layer: string; code: string } | null>(null)
  const reducedMotion = useReducedMotionPreference()
  const latest = useRef(props)
  useEffect(() => {
    latest.current = props
  })

  // Create the map once.
  useEffect(() => {
    if (!container.current) return
    if (!protocolAdded) {
      setWorkerUrl(workerUrl)
      addProtocol('pmtiles', new Protocol().tile)
      protocolAdded = true
    }
    const started = performance.now()
    let map: MapLibre
    try {
      map = new MapLibre({
        container: container.current,
        style: buildStyle(latest.current),
        bounds: [108.55, -8.22, 111.7, -5.72],
        fitBoundsOptions: { padding: 8 },
        maxBounds: [105.5, -10, 114.5, -3.5],
        minZoom: 5,
        maxZoom: 16,
        attributionControl: false,
        dragRotate: false,
        pitchWithRotate: false,
        touchPitch: false,
      })
    } catch {
      latest.current.onFail()
      return
    }
    mapRef.current = map
    map.touchZoomRotate.disableRotation()
    map.keyboard.disableRotation()
    map.addControl(new NavigationControl({ showCompass: false }), 'top-right')
    // Always open, never folded into an (i) button: the BIG credit must stay visible.
    map.addControl(new AttributionControl({ compact: false }), 'bottom-right')
    map.getCanvas().setAttribute('aria-label', latest.current.label)

    map.on('error', (event) => {
      if (!map.loaded() && /Failed to fetch|AJAXError|pmtiles/i.test(String(event.error))) {
        latest.current.onFail()
      }
    })
    map.on('load', () => setLoaded(true))
    // For measurements (RS-14): ms since navigation start and since the
    // map was created, when the first view is fully drawn.
    map.once('idle', () => {
      const now = performance.now()
      container.current?.setAttribute('data-map-ready', String(Math.round(now)))
      container.current?.setAttribute('data-map-draw', String(Math.round(now - started)))
    })
    let idle = 0
    map.on('idle', () => container.current?.setAttribute('data-map-idle', String(++idle)))

    const setHover = (next: { layer: string; code: string } | null) => {
      if (hovered.current) {
        map.setFeatureState(
          { source: SOURCE, sourceLayer: hovered.current.layer, id: hovered.current.code },
          { hover: false }
        )
      }
      hovered.current = next
      if (next) {
        map.setFeatureState(
          { source: SOURCE, sourceLayer: next.layer, id: next.code },
          { hover: true }
        )
      }
    }
    map.on('mousemove', (event) => {
      const region = regionAt(map, event.point)
      map.getCanvas().style.cursor = region ? 'pointer' : ''
      setHover(region ? { layer: LAYER_OF[region.level], code: region.code } : null)
      latest.current.onHover(region)
    })
    map.on('mouseout', () => {
      setHover(null)
      latest.current.onHover(null)
    })
    map.on('click', (event) => {
      const region = regionAt(map, event.point)
      if (!region) return
      setHover({ layer: LAYER_OF[region.level], code: region.code })
      latest.current.onHover(region)
      latest.current.onPick(region)
    })

    return () => {
      map.remove()
      mapRef.current = null
    }
  }, [])

  // Counts as feature state, so a new set never reloads the tiles.
  useEffect(() => {
    const map = mapRef.current
    if (!map || !loaded) return
    map.removeFeatureState({ source: SOURCE, sourceLayer: 'desa' })
    map.removeFeatureState({ source: SOURCE, sourceLayer: 'kecamatan' })
    map.removeFeatureState({ source: SOURCE, sourceLayer: 'kabupaten' })
    if (hovered.current) {
      map.setFeatureState(
        { source: SOURCE, sourceLayer: hovered.current.layer, id: hovered.current.code },
        { hover: true }
      )
    }
    if (selected.current) {
      map.setFeatureState(
        { source: SOURCE, sourceLayer: selected.current.layer, id: selected.current.code },
        { selected: true }
      )
    }
    if (!props.counts) return
    for (const [code, count] of Object.entries(props.counts.villages)) {
      map.setFeatureState({ source: SOURCE, sourceLayer: 'desa', id: code }, { count })
    }
    for (const [code, count] of Object.entries(props.counts.districts)) {
      map.setFeatureState({ source: SOURCE, sourceLayer: 'kecamatan', id: code }, { count })
    }
    for (const [code, count] of Object.entries(props.counts.regencies)) {
      map.setFeatureState({ source: SOURCE, sourceLayer: 'kabupaten', id: code }, { count })
    }
  }, [loaded, props.counts])

  // Basemap on or off.
  useEffect(() => {
    const map = mapRef.current
    if (!map || !loaded || !props.basemapUrl) return
    for (const layer of ['basemap-water-bg', 'basemap-earth', 'basemap-water', 'basemap-roads']) {
      map.setLayoutProperty(layer, 'visibility', props.basemap ? 'visible' : 'none')
    }
  }, [loaded, props.basemap, props.basemapUrl])

  // Fly to the picked region and outline it.
  useEffect(() => {
    const map = mapRef.current
    if (!map || !loaded || !props.selection) return
    const next = { layer: LAYER_OF[props.selection.level], code: props.selection.code }
    if (selected.current) {
      map.setFeatureState(
        { source: SOURCE, sourceLayer: selected.current.layer, id: selected.current.code },
        { selected: false }
      )
    }
    selected.current = next
    map.setFeatureState(
      { source: SOURCE, sourceLayer: next.layer, id: next.code },
      { selected: true }
    )
    map.fitBounds(props.selection.bounds, {
      padding: 32,
      maxZoom: props.selection.level === 'village' ? 13 : 12,
      animate: !reducedMotion,
    })
  }, [loaded, props.selection, reducedMotion])

  return <div ref={container} className="h-full w-full" data-testid="boundary-map" />
}
