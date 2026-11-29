// Component Imports
import BudgetVsActualChart from '@/components/shadcn-studio/blocks/chart-budget-vs-actual'
import type { BudgetCategoryPoint } from '@/components/shadcn-studio/blocks/chart-budget-vs-actual'

// Per-category budget limit versus actual spend for the current month
const budgetVsActualData: BudgetCategoryPoint[] = [
  { category: 'Food', limit: 650, spent: 130 },
  { category: 'Bills', limit: 430, spent: 270 },
  { category: 'Shopping', limit: 390, spent: 130 },
  { category: 'Transport', limit: 230, spent: 20 },
  { category: 'Miscellaneous', limit: 180, spent: 90 },
  { category: 'Entertainment', limit: 150, spent: 15 }
]

const ChartCardPreview = () => (
  <div className='py-8 sm:py-16 lg:py-24'>
    <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
      <BudgetVsActualChart className='mx-auto w-full max-w-3xl' data={budgetVsActualData} />
    </div>
  </div>
)

export default ChartCardPreview
