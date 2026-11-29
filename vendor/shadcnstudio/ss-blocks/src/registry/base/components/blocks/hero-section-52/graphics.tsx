// React Imports
import { useId } from 'react'
import type { Ref, SVGProps } from 'react'

// Util Imports
import { cn } from '@/lib/utils'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

// The app's mark: a pickup pin on a yellow tile, drawn so it stays crisp at nav size
export const GorideLogoMark = (props: SVGProps<SVGSVGElement>) => {
  return (
    <svg viewBox='0 0 24 24' fill='none' aria-hidden {...props}>
      <rect width='24' height='24' rx='7' fill='#F6B51E' />
      <path d='M12 4.8a6.4 6.4 0 0 0-1.6 12.6l3.1 2.4.4-2.6A6.4 6.4 0 0 0 12 4.8Z' fill='#14161B' />
      <circle cx='12' cy='11.2' r='2.3' fill='#F6B51E' />
    </svg>
  )
}

export const GorideAppleIcon = (props: SVGProps<SVGSVGElement>) => {
  return (
    <svg viewBox='0 0 24 24' fill='currentColor' aria-hidden {...props}>
      <path d='M16.37 12.6c-.02-2.3 1.88-3.4 1.96-3.46-1.07-1.56-2.73-1.78-3.32-1.8-1.41-.14-2.76.83-3.48.83-.72 0-1.82-.81-3-.79-1.54.02-2.96.9-3.76 2.28-1.6 2.78-.41 6.9 1.15 9.16.76 1.1 1.67 2.34 2.86 2.3 1.15-.05 1.58-.74 2.97-.74 1.38 0 1.77.74 2.98.72 1.23-.02 2.01-1.12 2.76-2.23.87-1.28 1.23-2.52 1.25-2.58-.03-.01-2.4-.92-2.42-3.65l.05-.04ZM14.1 5.86c.63-.77 1.06-1.83.94-2.89-.91.04-2.01.6-2.66 1.37-.58.67-1.09 1.75-.96 2.79 1.02.08 2.05-.52 2.68-1.27Z' />
    </svg>
  )
}

export const GoridePlayIcon = (props: SVGProps<SVGSVGElement>) => {
  return (
    <svg viewBox='0 0 24 24' aria-hidden {...props}>
      <path d='M4.2 2.6 13.6 12l-9.4 9.4a1.6 1.6 0 0 1-.7-1.35V3.95c0-.56.27-1.06.7-1.35Z' fill='#00d7fe' />
      <path d='m16.8 8.8-3.2 3.2-9.4-9.4c.5-.33 1.17-.38 1.73-.06L16.8 8.8Z' fill='#00f076' />
      <path d='m16.8 15.2-11.07 6.26c-.56.32-1.23.27-1.73-.06l9.6-9.4 3.2 3.2Z' fill='#ff3a44' />
      <path d='m20.5 10.6-3.7-1.8-3.2 3.2 3.2 3.2 3.7-1.8c1.1-.62 1.1-2.18 0-2.8Z' fill='#ffd500' />
    </svg>
  )
}

// A white car seen from above, nose pointing right, so a rotation turns it along the street
export const GorideCarTop = (props: SVGProps<SVGSVGElement>) => {
  return (
    <svg viewBox='0 0 44 24' fill='none' aria-hidden {...props}>
      <rect x='1' y='2' width='42' height='20' rx='8' fill='#FFFFFF' stroke='#14161B' strokeOpacity='0.2' />
      <path
        d='M28 5.5h4.5c2.6 0 4.5 2.9 4.5 6.5s-1.9 6.5-4.5 6.5H28c.9-2 1.4-4.2 1.4-6.5S28.9 7.5 28 5.5Z'
        fill='#14161B'
      />
      <path
        d='M9.5 6h3.2c-.8 1.8-1.2 3.8-1.2 6s.4 4.2 1.2 6H9.5C8 16.6 7.2 14.4 7.2 12S8 7.4 9.5 6Z'
        fill='#14161B'
        fillOpacity='0.85'
      />
      <rect x='14' y='6.5' width='12' height='11' rx='3' fill='#F2ECE1' />
      <rect x='40' y='4.5' width='2' height='4' rx='1' fill='#F6B51E' />
      <rect x='40' y='15.5' width='2' height='4' rx='1' fill='#F6B51E' />
    </svg>
  )
}

// A black SUV seen from above, nose pointing right: longer and boxier than the car, with roof rails
export const GorideSuvTop = (props: SVGProps<SVGSVGElement>) => {
  return (
    <svg viewBox='0 0 50 26' fill='none' aria-hidden {...props}>
      <rect x='1' y='2' width='48' height='22' rx='6' fill='#22252B' stroke='#14161B' strokeOpacity='0.4' />
      <path d='M33 5h5c2.8 0 5 3.6 5 8s-2.2 8-5 8h-5c1-2.3 1.5-5 1.5-8S34 7.3 33 5Z' fill='#5B6270' />
      <path
        d='M8.5 5.5h3c-.8 2.2-1.2 4.8-1.2 7.5s.4 5.3 1.2 7.5h-3C7.3 18.6 6.6 15.9 6.6 13s.7-5.6 1.9-7.5Z'
        fill='#5B6270'
      />
      <rect x='14' y='6' width='17' height='14' rx='2.5' fill='#30343B' />
      <path d='M15 7.5h15M15 18.5h15' stroke='#8A919C' strokeWidth='1' strokeLinecap='round' />
      <rect x='46' y='4.5' width='2' height='4' rx='1' fill='#F6B51E' />
      <rect x='46' y='17.5' width='2' height='4' rx='1' fill='#F6B51E' />
    </svg>
  )
}

// A scooter and its rider seen from above, nose pointing right: yellow helmet, black handlebar
export const GorideBikeTop = (props: SVGProps<SVGSVGElement>) => {
  return (
    <svg viewBox='0 0 40 20' fill='none' aria-hidden {...props}>
      <rect x='3' y='7.5' width='33' height='5' rx='2.5' fill='#14161B' />
      <path d='M31 2.5v15' stroke='#14161B' strokeWidth='2.4' strokeLinecap='round' />
      <ellipse cx='18' cy='10' rx='6.5' ry='7.5' fill='#3A3D45' />
      <circle cx='20.5' cy='10' r='4.6' fill='#F6B51E' stroke='#14161B' strokeOpacity='0.3' />
      <rect x='35' y='8.5' width='3' height='3' rx='1' fill='#FFE7A6' />
    </svg>
  )
}

type RouteLayerProps = SVGProps<SVGSVGElement> & {

  // The dotted line from the pickup to a chosen drop-off, before booking
  previewRef: Ref<SVGPathElement>

  // The yellow line the booked ride is still to drive
  routeRef: Ref<SVGPathElement>

  // 'page' for the paper city, 'lens' for the phone's map, which draws them a touch heavier
  scale?: 'page' | 'lens'
}

// Two empty paths whose shapes the caller writes every frame, so the routes follow the moving car
export const GorideRouteLayer = ({ previewRef, routeRef, scale = 'page', ...props }: RouteLayerProps) => {
  // Vars
  const lens = scale === 'lens'

  return (
    <svg aria-hidden {...props}>
      <path
        ref={previewRef}
        fill='none'
        strokeWidth={lens ? 4 : 3}
        strokeLinecap='round'
        strokeLinejoin='round'
        strokeDasharray={lens ? '1 8' : '1 9'}
        className='stroke-(--foreground)'
        strokeOpacity={lens ? 0.55 : 0.7}
      />
      <path
        ref={routeRef}
        fill='none'
        strokeWidth={lens ? 5 : 4}
        strokeLinecap='round'
        strokeLinejoin='round'
        className='stroke-(--primary)'
      />
    </svg>
  )
}

type CityPlanProps = SVGProps<SVGSVGElement> & {

  // 'ink' is the paper map on the page; 'app' is the same streets in the app's colours, seen through the phone
  variant: 'ink' | 'app'
  width: number
  height: number
  spacing: number
  angle: number
  center: { x: number; y: number }
  reach: number
  avenueEvery: number
  river: string

  // Two-block parks, by the crossing at their top-left corner
  parks: { i: number; j: number }[]

  // District names, written small into the app's map only
  labels?: { name: string; x: number; y: number }[]

  // Road names, written along the avenues of the paper map
  roads?: string[]
}

const range = (reach: number) => Array.from({ length: reach * 2 + 1 }, (_, k) => k - reach)

// A steady pseudo-random 0–1 per block, so the paper tones never reshuffle between renders
const tone = (i: number, j: number) => {
  const n = Math.sin(i * 127.1 + j * 311.7) * 43758.5453

  return n - Math.floor(n)
}

/**
 * The street grid as one drawing in panel px: toned blocks, parks and the river under it, avenues
 * wider than streets. Drawn twice from the same numbers, so the phone's view lines up with the page
 */
export const GorideCityPlan = ({
  variant,
  width,
  height,
  spacing,
  angle,
  center,
  reach,
  avenueEvery,
  river,
  parks,
  labels = [],
  roads = [],
  ...props
}: CityPlanProps) => {
  // Hooks
  const id = useId()

  // Vars
  const app = variant === 'app'
  const far = reach * spacing
  const lines = range(reach)
  const rad = (angle * Math.PI) / 180
  const gap = spacing * (app ? 0.1 : 0.09)

  // Paper blocks only where they can be seen, in a few tones from the same warm paper colour
  const blocks = app
    ? []
    : lines.flatMap(i =>
        lines
          .map(j => ({ i, j, shade: tone(i, j) }))
          .filter(({ i: bi, j: bj, shade }) => {
            const cx = center.x + (bi + 0.5) * spacing * Math.cos(rad) - (bj + 0.5) * spacing * Math.sin(rad)
            const cy = center.y + (bi + 0.5) * spacing * Math.sin(rad) + (bj + 0.5) * spacing * Math.cos(rad)

            return shade > 0.28 && cx > -spacing && cx < width + spacing && cy > -spacing && cy < height + spacing
          })
      )

  const avenues = lines.filter(k => k % avenueEvery === 0 && Math.abs(k) < reach - 1)

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} fill='none' aria-hidden {...props}>
      <defs>
        <pattern id={id} width='7' height='7' patternUnits='userSpaceOnUse'>
          <circle cx='3.5' cy='3.5' r='0.9' className='fill-(--foreground)' fillOpacity='0.16' />
        </pattern>
      </defs>

      {app && <rect width={width} height={height} className='fill-(--gr-map-block)' />}

      <g transform={`translate(${center.x} ${center.y}) rotate(${angle})`}>
        {blocks.map(block => (
          <rect
            key={`${block.i}:${block.j}`}
            x={block.i * spacing + gap}
            y={block.j * spacing + gap}
            width={spacing - gap * 2}
            height={spacing - gap * 2}
            rx='2'
            className='fill-(--gr-paper-block)'
            fillOpacity={0.35 + block.shade * 0.65}
          />
        ))}

        {parks.map(park => (
          <g key={`${park.i}:${park.j}`}>
            <rect
              x={park.i * spacing + gap}
              y={park.j * spacing + gap}
              width={spacing * 2 - gap * 2}
              height={spacing - gap * 2}
              rx={app ? spacing * 0.12 : 3}
              className={app ? 'fill-(--gr-map-park)' : 'fill-(--gr-paper-park)'}
            />
            {!app && (
              <rect
                x={park.i * spacing + gap}
                y={park.j * spacing + gap}
                width={spacing * 2 - gap * 2}
                height={spacing - gap * 2}
                rx='3'
                fill={`url(#${id})`}
              />
            )}
          </g>
        ))}
      </g>

      <path
        d={river}
        strokeWidth={spacing * 0.8}
        strokeLinecap='round'
        className={app ? 'stroke-(--gr-map-water)' : 'stroke-(--gr-paper-water)'}
      />

      <g transform={`translate(${center.x} ${center.y}) rotate(${angle})`}>
        {lines.map(k => {
          const avenue = k % avenueEvery === 0
          const stroke = app ? (avenue ? spacing * 0.32 : spacing * 0.2) : avenue ? spacing * 0.2 : 1
          const paint = app || avenue ? 'stroke-(--card)' : 'stroke-(--foreground)'
          const opacity = app || avenue ? 1 : 0.07

          return (
            <g key={k}>
              <line
                x1={k * spacing}
                x2={k * spacing}
                y1={-far}
                y2={far}
                strokeWidth={stroke}
                className={paint}
                strokeOpacity={opacity}
              />
              <line
                x1={-far}
                x2={far}
                y1={k * spacing}
                y2={k * spacing}
                strokeWidth={stroke}
                className={paint}
                strokeOpacity={opacity}
              />
            </g>
          )
        })}

        {/* Each avenue carries its name once, along the road, like a printed map */}
        {!app &&
          roads.length > 0 &&
          avenues.map((k, index) => (
            <g key={`road-${k}`} className='fill-(--foreground)' fillOpacity='0.32'>
              <text
                x={k * spacing}
                y={(index % 2 ? 1.5 : -2.5) * spacing}
                transform={`rotate(-90 ${k * spacing} ${(index % 2 ? 1.5 : -2.5) * spacing})`}
                textAnchor='middle'
                dominantBaseline='central'
                fontSize={spacing * 0.17}
                fontWeight='600'
                letterSpacing='0.18em'
              >
                {roads[index % roads.length].toUpperCase()}
              </text>
              <text
                x={(index % 2 ? -1.5 : 2.5) * spacing}
                y={k * spacing}
                textAnchor='middle'
                dominantBaseline='central'
                fontSize={spacing * 0.17}
                fontWeight='600'
                letterSpacing='0.18em'
              >
                {roads[(index + 3) % roads.length].toUpperCase()}
              </text>
            </g>
          ))}
      </g>

      {app &&
        labels.map(label => (
          <text
            key={label.name}
            x={label.x}
            y={label.y}
            textAnchor='middle'
            className='fill-(--foreground) font-semibold'
            fillOpacity='0.5'
            fontSize={spacing * 0.2}
            letterSpacing='0.04em'
          >
            {label.name.toUpperCase()}
          </text>
        ))}
    </svg>
  )
}

type VehicleIconProps = {
  kind: string

  // Length of the vehicle in px; its width follows the drawing
  length: number
  className?: string
}

export const VehicleIcon = ({ kind, length, className }: VehicleIconProps) => {
  const classes = cn('-translate-x-1/2 -translate-y-1/2', className)

  if (kind === 'xl') return <GorideSuvTop width={length * 1.1} height={length * 0.57} className={classes} />

  if (kind === 'bike') return <GorideBikeTop width={length * 0.82} height={length * 0.41} className={classes} />

  return <GorideCarTop width={length} height={length * 0.55} className={classes} />
}

type GlyphProps = { className?: string; strokeWidth?: number }

export const StarGlyph = ({ className, strokeWidth }: GlyphProps) => (
  <IconPlaceholder
    lucide='StarIcon'
    tabler='IconStar'
    hugeicons='StarIcon'
    phosphor='StarIcon'
    remixicon='RiStarFill'
    aria-hidden
    strokeWidth={strokeWidth}
    className={className}
  />
)

export const FlagGlyph = ({ className, strokeWidth }: GlyphProps) => (
  <IconPlaceholder
    lucide='FlagIcon'
    tabler='IconFlag'
    hugeicons='Flag02Icon'
    phosphor='FlagIcon'
    remixicon='RiFlagLine'
    aria-hidden
    strokeWidth={strokeWidth}
    className={className}
  />
)

export const MapPinGlyph = ({ className, strokeWidth }: GlyphProps) => (
  <IconPlaceholder
    lucide='MapPinIcon'
    tabler='IconMapPin'
    hugeicons='Location01Icon'
    phosphor='MapPinIcon'
    remixicon='RiMapPinLine'
    aria-hidden
    strokeWidth={strokeWidth}
    className={className}
  />
)

export const CarFrontGlyph = ({ className, strokeWidth }: GlyphProps) => (
  <IconPlaceholder
    lucide='CarFrontIcon'
    tabler='IconCar'
    hugeicons='Car01Icon'
    phosphor='CarIcon'
    remixicon='RiCarLine'
    aria-hidden
    strokeWidth={strokeWidth}
    className={className}
  />
)

export const CarGlyph = ({ className, strokeWidth }: GlyphProps) => (
  <IconPlaceholder
    lucide='CarIcon'
    tabler='IconCar'
    hugeicons='Car03Icon'
    phosphor='CarProfileIcon'
    remixicon='RiCarLine'
    aria-hidden
    strokeWidth={strokeWidth}
    className={className}
  />
)

export const BikeGlyph = ({ className, strokeWidth }: GlyphProps) => (
  <IconPlaceholder
    lucide='BikeIcon'
    tabler='IconMotorbike'
    hugeicons='MotorbikeIcon'
    phosphor='MotorcycleIcon'
    remixicon='RiMotorbikeLine'
    aria-hidden
    strokeWidth={strokeWidth}
    className={className}
  />
)

export const CheckGlyph = ({ className, strokeWidth }: GlyphProps) => (
  <IconPlaceholder
    lucide='CheckIcon'
    tabler='IconCheck'
    hugeicons='Tick02Icon'
    phosphor='CheckIcon'
    remixicon='RiCheckLine'
    aria-hidden
    strokeWidth={strokeWidth}
    className={className}
  />
)

export const ChevronRightGlyph = ({ className, strokeWidth }: GlyphProps) => (
  <IconPlaceholder
    lucide='ChevronRightIcon'
    tabler='IconChevronRight'
    hugeicons='ArrowRight01Icon'
    phosphor='CaretRightIcon'
    remixicon='RiArrowRightSLine'
    aria-hidden
    strokeWidth={strokeWidth}
    className={className}
  />
)

export const LoaderGlyph = ({ className, strokeWidth }: GlyphProps) => (
  <IconPlaceholder
    lucide='LoaderCircleIcon'
    tabler='IconLoader2'
    hugeicons='RefreshIcon'
    phosphor='CircleNotchIcon'
    remixicon='RiLoader4Line'
    aria-hidden
    strokeWidth={strokeWidth}
    className={className}
  />
)

export const NavigationGlyph = ({ className, strokeWidth }: GlyphProps) => (
  <IconPlaceholder
    lucide='NavigationIcon'
    tabler='IconNavigation'
    hugeicons='NavigationIcon'
    phosphor='NavigationArrowIcon'
    remixicon='RiNavigationLine'
    aria-hidden
    strokeWidth={strokeWidth}
    className={className}
  />
)

export const PhoneGlyph = ({ className, strokeWidth }: GlyphProps) => (
  <IconPlaceholder
    lucide='PhoneIcon'
    tabler='IconPhone'
    hugeicons='Call02Icon'
    phosphor='PhoneIcon'
    remixicon='RiPhoneLine'
    aria-hidden
    strokeWidth={strokeWidth}
    className={className}
  />
)

export const ChatGlyph = ({ className, strokeWidth }: GlyphProps) => (
  <IconPlaceholder
    lucide='MessageCircleIcon'
    tabler='IconMessageCircle'
    hugeicons='MessageIcon'
    phosphor='ChatCircleIcon'
    remixicon='RiChat3Line'
    aria-hidden
    strokeWidth={strokeWidth}
    className={className}
  />
)

export const ShareGlyph = ({ className, strokeWidth }: GlyphProps) => (
  <IconPlaceholder
    lucide='Share2Icon'
    tabler='IconShare'
    hugeicons='Share08Icon'
    phosphor='ShareNetworkIcon'
    remixicon='RiShare2Line'
    aria-hidden
    strokeWidth={strokeWidth}
    className={className}
  />
)

export const ShieldGlyph = ({ className, strokeWidth }: GlyphProps) => (
  <IconPlaceholder
    lucide='ShieldCheckIcon'
    tabler='IconShieldCheck'
    hugeicons='ShieldCheck'
    phosphor='ShieldCheckIcon'
    remixicon='RiShieldKeyholeLine'
    aria-hidden
    strokeWidth={strokeWidth}
    className={className}
  />
)

export const SignalGlyph = ({ className, strokeWidth }: GlyphProps) => (
  <IconPlaceholder
    lucide='SignalIcon'
    tabler='IconCellSignal4'
    hugeicons='SignalFull01Icon'
    phosphor='CellSignalFullIcon'
    remixicon='RiSignalCellular3Line'
    aria-hidden
    strokeWidth={strokeWidth}
    className={className}
  />
)

export const WifiGlyph = ({ className, strokeWidth }: GlyphProps) => (
  <IconPlaceholder
    lucide='WifiIcon'
    tabler='IconWifi'
    hugeicons='Wifi01Icon'
    phosphor='WifiHighIcon'
    remixicon='RiWifiLine'
    aria-hidden
    strokeWidth={strokeWidth}
    className={className}
  />
)

export const BatteryGlyph = ({ className, strokeWidth }: GlyphProps) => (
  <IconPlaceholder
    lucide='BatteryFullIcon'
    tabler='IconBatteryFilled'
    hugeicons='BatteryFullIcon'
    phosphor='BatteryFullIcon'
    remixicon='RiBatteryLine'
    aria-hidden
    strokeWidth={strokeWidth}
    className={className}
  />
)
