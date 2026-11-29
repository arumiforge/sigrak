import { Button } from '@/components/ui/button'

const AnnouncementBannerPage = () => {
  return (
    <div className='flex h-150 items-start justify-center p-8'>
      <div className='bg-muted mt-auto flex w-242 items-center justify-between gap-4 rounded-md px-5 py-4 max-md:flex-col max-md:items-start'>
        <div>
          <h4 className='font-medium sm:text-xl'>
            <span className='mr-1.5'>💡</span>Follow these quick tips to get more out of our platform.
          </h4>
        </div>
        <Button>View Tips</Button>
      </div>
    </div>
  )
}

export default AnnouncementBannerPage
