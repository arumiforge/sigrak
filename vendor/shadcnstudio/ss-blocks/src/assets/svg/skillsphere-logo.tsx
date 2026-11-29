import type { SVGAttributes } from 'react'

type LogoProps = SVGAttributes<SVGElement> & {
  outerColor?: string
  fillColor?: string
}

const SkillsphereLogo = ({
  outerColor = 'var(--primary)',
  fillColor = 'var(--primary-foreground)',
  ...props
}: LogoProps) => {
  return (
    <svg
      width='32'
      height='32'
      viewBox='0 0 32 32'
      fill='none'
      xmlns='http://www.w3.org/2000/svg'
      className='shrink-0'
      {...props}
    >
      <rect
        width='32'
        height='32'
        rx='16'
        transform='matrix(-4.37114e-08 1 1 4.37114e-08 1.39876e-06 0)'
        fill={outerColor}
      />

      <mask id='mask0_35983_6983' maskUnits='userSpaceOnUse' x='5' y='10' width='22' height='17'>
        <path d='M5 10.0742H27V26.5529H5V10.0742Z' fill='white' />
      </mask>

      <g mask='url(#mask0_35983_6983)'>
        <path
          d='M5 11.7012C5 11.7012 14.347 16.1784 16 23.1252C16 23.1252 18.2225 15.5089 27 11.7527C27 11.7527 25.1191 15.9729 24.2065 21.6328C24.2065 21.6328 18.8779 21.9424 15.9471 26.5478C15.9471 26.5478 14.0593 22.4142 7.9546 21.6528C7.95433 21.6528 6.62367 14.7663 5 11.7012Z'
          fill={fillColor}
        />
      </g>

      <path
        d='M26.5903 8.61904C20.445 11.2718 16.0278 19.5929 16.0278 19.5929C14.2206 13.6839 5.50562 8.49805 5.50562 8.49805C5.50562 8.49805 12.3272 10.361 16.043 15.0536C16.0417 15.0549 19.3558 10.4152 26.5903 8.61904Z'
        fill={fillColor}
      />

      <path
        d='M21.4367 7.44842L16.0318 5.44922L10.5964 7.50691L13.1231 8.18266V9.23634C13.1205 9.27801 13.1149 9.31834 13.1149 9.36161C13.0844 10.9423 14.3678 12.2478 15.9805 12.2785C17.5932 12.309 18.9252 11.0537 18.9546 9.47406C18.9573 9.36028 18.9503 9.2489 18.9391 9.13912V8.21311L20.4976 7.73634V9.4575H20.7879V7.6474L21.4367 7.44842Z'
        fill={fillColor}
      />
    </svg>
  )
}

export default SkillsphereLogo
