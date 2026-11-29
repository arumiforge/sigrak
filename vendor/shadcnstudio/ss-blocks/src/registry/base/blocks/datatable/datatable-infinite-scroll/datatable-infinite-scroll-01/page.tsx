import { Card } from '@/components/ui/card'

import InfiniteScrollDatatable from '@/components/shadcn-studio/blocks/datatable-infinite-scroll-01/datatable-infinite-scroll-01'

const DataTablePreview = () => {
  return (
    <div className='py-6 2xl:py-24'>
      <div className='mx-auto max-w-7xl max-xl:mx-6'>
        <Card className='mx-auto w-full py-0'>
          <InfiniteScrollDatatable />
        </Card>
      </div>
    </div>
  )
}

export default DataTablePreview
