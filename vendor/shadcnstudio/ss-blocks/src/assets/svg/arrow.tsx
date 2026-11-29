// React Imports
import type { SVGAttributes } from 'react'

const Arrow = (props: SVGAttributes<SVGElement>) => {
  return (
    <svg width='0.8em' height='1em' viewBox='0 0 12 15' fill='none' xmlns='http://www.w3.org/2000/svg' {...props}>
      <path
        d='M0.787956 8.45346L10.1335 0.896427C10.6161 0.50622 11.333 0.874826 11.3056 1.49904L10.7741 13.588C10.7458 14.2308 9.96219 14.5168 9.52723 14.0431L6.30586 10.5348C6.18887 10.4074 6.03072 10.3261 5.85999 10.3056L1.15899 9.74041C0.52424 9.6641 0.291047 8.85527 0.787956 8.45346Z'
        fill='currentColor'
      />
    </svg>
  )
}

export default Arrow
