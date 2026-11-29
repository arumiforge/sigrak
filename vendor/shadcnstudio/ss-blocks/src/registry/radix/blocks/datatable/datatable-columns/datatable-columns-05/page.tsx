import { Card } from '@/components/ui/card'

import DatatableColumns05 from '@/components/shadcn-studio/blocks/datatable-columns-05/datatable-columns-05'

export default function Page() {
  return (
    <div className='py-6 2xl:py-24'>
      <div className='mx-auto max-w-7xl max-xl:mx-6'>
        <Card className='mx-auto w-full rounded-lg py-0'>
          <DatatableColumns05 />
        </Card>
      </div>
    </div>
  )
}
