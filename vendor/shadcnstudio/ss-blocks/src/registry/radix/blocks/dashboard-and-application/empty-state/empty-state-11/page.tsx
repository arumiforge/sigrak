import EmptyState from '@/components/shadcn-studio/blocks/empty-state-11/empty-state-11'

const EmptyStatePage = () => {
  return (
    <div className='flex min-h-svh items-center justify-center py-8 sm:py-12'>
      <div className='mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8'>
        <div className='flex justify-center'>
          <EmptyState />
        </div>
      </div>
    </div>
  )
}

export default EmptyStatePage
