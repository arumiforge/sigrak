import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Alert, AlertTitle } from '@/registry/radix/ui/alert'

const AlertPureDestructiveDemo = () => {
  return (
    <Alert variant='destructive' className='border-destructive *:[svg]:row-span-1'>
      <IconPlaceholder
        lucide='TriangleAlertIcon'
        tabler='IconAlertTriangle'
        hugeicons='AlertIcon'
        phosphor='WarningIcon'
        remixicon='RiAlertLine'
      />
      <AlertTitle>Unable to process your payment.</AlertTitle>
    </Alert>
  )
}

export default AlertPureDestructiveDemo
