import CustomerActivityCard from '@/components/shadcn-studio/blocks/widget-component-20/widget-customer-activity'

const WidgetCardPreview = () => {
  return (
    <div className='mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-16'>
      <div className='flex justify-center'>
        <CustomerActivityCard
          title='Customer activity'
          activeCustomers={856}
          churnedCustomers={144}
          progressValue={86}
          className='w-full max-w-120'
        />
      </div>
    </div>
  )
}

export default WidgetCardPreview
