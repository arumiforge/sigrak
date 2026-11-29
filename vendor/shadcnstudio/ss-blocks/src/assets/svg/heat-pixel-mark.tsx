// React Imports
import type { SVGProps } from 'react'

const HeatPixelMark = (props: SVGProps<SVGSVGElement>) => {
  return (
    <svg viewBox='0 0 5 5' fill='currentColor' shapeRendering='crispEdges' aria-hidden {...props}>
      <path d='M0 0h1v5H0zM1 2h1v1H1zM2 1h1v1H2zM3 0h1v1H3zM2 3h1v1H2z' />
      <path d='M3 4h2v1H3z' fill='var(--heat-3, currentColor)' />
    </svg>
  )
}

export default HeatPixelMark
