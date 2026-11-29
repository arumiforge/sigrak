// React Imports
import type { SVGAttributes } from 'react'

const FramerIcon = (props: SVGAttributes<SVGElement>) => {
  return (
    <svg
      xmlns='http://www.w3.org/2000/svg'
      width='24'
      height='24'
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      strokeWidth='2'
      strokeLinecap='round'
      strokeLinejoin='round'
      aria-hidden='true'
      {...props}
    >
      <path d='M5 16V9h14V2H5l14 14h-7m-7 0 7 7v-7m-7 0h7'></path>
    </svg>
  )
}

export default FramerIcon
