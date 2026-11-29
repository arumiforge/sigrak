import { Card } from '@/components/ui/card'

import DeploymentsDatatable from '@/components/shadcn-studio/blocks/datatable-infinite-scroll-02/datatable-infinite-scroll-02'

const DataTablePreview = () => {
  return (
    <div className='py-6 2xl:py-24'>
      <div className='mx-auto max-w-7xl max-xl:mx-6'>
        <Card className='mx-auto w-full py-0'>
          <DeploymentsDatatable />
        </Card>
      </div>
    </div>
  )
}

export default DataTablePreview
