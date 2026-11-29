import HeadcountAnalyticsCard from '@/components/shadcn-studio/blocks/chart-head-count-analytics'

const ChartCardPreview = () => {
  return (
    <div className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        <div className='flex justify-center'>
          <HeadcountAnalyticsCard className='w-full max-w-200' />
        </div>
      </div>
    </div>
  )
}

export default ChartCardPreview
