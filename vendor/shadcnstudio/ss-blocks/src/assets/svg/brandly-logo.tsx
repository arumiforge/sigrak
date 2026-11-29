// SVG Imports
import BrandlyLogo from '@/assets/svg/brandly'

// Util Imports

type LogoComponentProps = {
  outerColor?: string
  fillColor?: string
}

const BrandlyLogoText = ({ outerColor, fillColor }: LogoComponentProps) => {
  return (
    <div className='flex items-center gap-3'>
      <BrandlyLogo outerColor={outerColor} fillColor={fillColor} />
      <span className='text-xl font-semibold'>Brandly</span>
    </div>
  )
}

export default BrandlyLogoText
