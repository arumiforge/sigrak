import CompanyStockGraph from '@/components/shadcn-studio/blocks/statistics-company-stock-graph'

const StatisticsCardPreview = () => {
  return (
    <div className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        <div className='flex justify-center'>
          <CompanyStockGraph className='h-full w-full sm:max-w-3xl' />
        </div>
      </div>
    </div>
  )
}

export default StatisticsCardPreview
