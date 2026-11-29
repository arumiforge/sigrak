// SVG Imports
import NotificationBox from '@/assets/svg/notification-box'

const TicketEmptyState = () => (
  <div className='flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center'>
    <NotificationBox className='text-muted-foreground h-auto w-24 xl:w-30' />
    <div className='flex flex-col items-center gap-1.5'>
      <p className='text-foreground text-2xl font-semibold xl:text-3xl'>No tickets yet</p>
      <p className='text-muted-foreground max-w-sm text-sm text-balance'>
        Create a ticket to start tracking a customer request here.
      </p>
    </div>
  </div>
)

export default TicketEmptyState
