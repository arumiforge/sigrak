import OSUsersCard from '@/components/shadcn-studio/blocks/chart-os-users'

const ChartCardPreview = () => {
  return (
    <div className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        <div className='flex justify-center'>
          <OSUsersCard className='w-full max-w-150' />
        </div>
      </div>
    </div>
  )
}

export default ChartCardPreview
