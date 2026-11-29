export type MapStyleId = 'default' | 'streets' | 'outdoors'

export const MAP_STYLE_OPTIONS: { id: MapStyleId; name: string; description: string }[] = [
  { id: 'default', name: 'Default', description: 'Theme-aware Carto base map' },
  { id: 'streets', name: 'Streets', description: 'Detailed streets and labels' },
  { id: 'outdoors', name: 'Outdoors', description: 'Terrain-focused Stadia style' }
]

const STREETS_STYLE = 'https://tiles.openfreemap.org/styles/liberty'

function stadiaUrl(style: string) {
  const apiKey = process.env.NEXT_PUBLIC_STADIA_MAPS_API_KEY

  return apiKey
    ? `https://tiles.stadiamaps.com/styles/${style}.json?api_key=${apiKey}`
    : `https://tiles.stadiamaps.com/styles/${style}.json`
}

export function getMapStyles(styleId: MapStyleId) {
  if (styleId === 'streets') {
    return { light: STREETS_STYLE, dark: STREETS_STYLE }
  }

  if (styleId === 'outdoors') {
    const outdoorsStyle = stadiaUrl('outdoors')

    return { light: outdoorsStyle, dark: outdoorsStyle }
  }

  return undefined
}
