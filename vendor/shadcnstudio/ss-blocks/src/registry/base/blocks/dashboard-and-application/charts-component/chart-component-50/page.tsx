import ContentPlatformAnalyticsCard from '@/components/shadcn-studio/blocks/chart-component-50/chart-content-platform-analytics'

const ChartCardPreview = () => {
  return (
    <div className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        <div className='flex justify-center'>
          <ContentPlatformAnalyticsCard className='w-full md:max-w-280' />
        </div>
      </div>
    </div>
  )
}

export default ChartCardPreview
