// React Imports
import type { ReactNode } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import PremiumBreakdownChart from '@/components/shadcn-studio/blocks/chart-premium-breakdown'
import type { PremiumPolicyPoint } from '@/components/shadcn-studio/blocks/chart-premium-breakdown'

// Annualized premium split by policy type
const premiumData: PremiumPolicyPoint[] = [
  { policyType: 'life', label: 'Life', amount: 1900 },
  { policyType: 'vehicle', label: 'Vehicle', amount: 1700 },
  { policyType: 'health', label: 'Health', amount: 1700 },
  { policyType: 'home', label: 'Home', amount: 980 },
  { policyType: 'travel', label: 'Travel', amount: 65 }
]

const premiumIcons: Record<PremiumPolicyPoint['policyType'], ReactNode> = {
  health: (
    <IconPlaceholder
      lucide='HeartPulseIcon'
      tabler='IconHeartbeat'
      hugeicons='Cardiogram02Icon'
      phosphor='HeartbeatIcon'
      remixicon='RiHeartPulseLine'
    />
  ),
  life: (
    <IconPlaceholder
      lucide='BriefcaseMedicalIcon'
      tabler='IconFirstAidKit'
      hugeicons='Hospital02Icon'
      phosphor='FirstAidKitIcon'
      remixicon='RiFirstAidKitLine'
    />
  ),
  vehicle: (
    <IconPlaceholder lucide='CarIcon' tabler='IconCar' hugeicons='Car03Icon' phosphor='CarIcon' remixicon='RiCarLine' />
  ),
  home: (
    <IconPlaceholder
      lucide='HouseIcon'
      tabler='IconHome'
      hugeicons='Home03Icon'
      phosphor='HouseIcon'
      remixicon='RiHome4Line'
    />
  ),
  travel: (
    <IconPlaceholder
      lucide='PlaneIcon'
      tabler='IconPlaneTilt'
      hugeicons='Airplane01Icon'
      phosphor='AirplaneTiltIcon'
      remixicon='RiPlaneLine'
    />
  )
}

const ChartCardPreview = () => (
  <div className='py-8 sm:py-16 lg:py-24'>
    <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
      <PremiumBreakdownChart className='mx-auto w-full max-w-lg' data={premiumData} icons={premiumIcons} />
    </div>
  </div>
)

export default ChartCardPreview
