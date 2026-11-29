// React Imports
import type { SVGProps } from 'react'

type Props = SVGProps<SVGSVGElement> & { face: number }

/**
 * Five 12 × 12 pixel portraits, one character per square: b background, h hair or beard, s skin, e eyes,
 * m mouth, c shirt, g glasses, k cap or headphones. Each face has its own colours; backgrounds use the heat ramp
 */
const FACES = [
  {
    colours: { b: '#8593ea', h: '#3a3350', s: '#f1c7a5', e: '#141414', m: '#b2453c', c: '#f6d08a' },
    rows: [
      'bbbbbbbbbbbb',
      'bbbbhhhhbbbb',
      'bbbhhhhhhbbb',
      'bbhhhhhhhhbb',
      'bbhsssssshbb',
      'bbsesssssebb',
      'bbssssssssbb',
      'bbsssmmsssbb',
      'bbbssssssbbb',
      'bbbbssssbbbb',
      'bbccccccccbb',
      'bccccccccccb'
    ]
  },
  {
    colours: { b: '#e88bb3', h: '#3b2416', s: '#8d5a3b', e: '#141414', m: '#f1c7a5', c: '#141414', g: '#141414' },
    rows: [
      'bbbbbbbbbbbb',
      'bbbhhhhhhbbb',
      'bbhhhhhhhhbb',
      'bbhsssssshbb',
      'bbssssssssbb',
      'bbgggssgggbb',
      'bbssssssssbb',
      'bbhsshhsshbb',
      'bbhhhmmhhhbb',
      'bbbhhhhhhbbb',
      'bbccccccccbb',
      'bccccccccccb'
    ]
  },
  {
    colours: { b: '#f5a07a', k: '#3a3350', s: '#c98e64', e: '#141414', m: '#7a2e24', c: '#ffffff', h: '#3a3350' },
    rows: [
      'bbbbbbbbbbbb',
      'bbbkkkkkkbbb',
      'bbkkkkkkkkbb',
      'bbkkkkkkkkkk',
      'bbhsssssshbb',
      'bbsesssssebb',
      'bbssssssssbb',
      'bbssmmmmssbb',
      'bbbssssssbbb',
      'bbbbssssbbbb',
      'bbccccccccbb',
      'bccccccccccb'
    ]
  },
  {
    colours: { b: '#3a3350', h: '#d9845f', s: '#f6d3b8', e: '#141414', m: '#b2453c', c: '#f6d08a' },
    rows: [
      'bbbbbbbbbbbb',
      'bbbbhhhhbbbb',
      'bbbhhhhhhbbb',
      'bbhhhhhhhhbb',
      'bbhsssssshbb',
      'bhsesssseshb',
      'bhsssssssshb',
      'bhsssmmssshb',
      'bhhsssssshhb',
      'bhhbssssbhhb',
      'bhcccccccchb',
      'bccccccccccb'
    ]
  },
  {
    colours: { b: '#f6d08a', s: '#a8693f', k: '#141414', e: '#141414', h: '#2a1a12', m: '#f1c7a5', c: '#e88bb3' },
    rows: [
      'bbbbbbbbbbbb',
      'bbbbssssbbbb',
      'bbbkkkkkkbbb',
      'bbksssssskbb',
      'bkksssssskkb',
      'bkksesseskkb',
      'bkksssssskkb',
      'bbbhsmmshbbb',
      'bbbhhhhhhbbb',
      'bbbbhhhhbbbb',
      'bbccccccccbb',
      'bccccccccccb'
    ]
  }
]

const runsOf = (row: string) => {
  const runs: { x: number; width: number; key: string }[] = []

  for (let x = 0; x < row.length; ) {
    let end = x

    while (end < row.length && row[end] === row[x]) end++

    runs.push({ x, width: end - x, key: row[x] })
    x = end
  }

  return runs
}

const HeatPixelAvatar = ({ face, ...props }: Props) => {
  const { colours, rows } = FACES[face % FACES.length]

  return (
    <svg viewBox='0 0 12 12' shapeRendering='crispEdges' aria-hidden {...props}>
      {rows.map((row, y) =>
        runsOf(row).map(run => (
          <rect
            key={`${y}-${run.x}`}
            x={run.x}
            y={y}
            width={run.width}
            height={1}
            fill={colours[run.key as keyof typeof colours]}
          />
        ))
      )}
    </svg>
  )
}

export default HeatPixelAvatar
