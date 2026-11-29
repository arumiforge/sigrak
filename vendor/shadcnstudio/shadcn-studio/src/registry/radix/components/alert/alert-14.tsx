import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Alert, AlertTitle } from '@/registry/radix/ui/alert'

const AlertDestructiveDemo = () => {
  return (
    <Alert variant='destructive' className='*:[svg]:row-span-1'>
      <IconPlaceholder
        lucide='TriangleAlertIcon'
        tabler='IconAlertTriangle'
        hugeicons='AlertIcon'
        phosphor='WarningIcon'
        remixicon='RiAlertLine'
      />
      <AlertTitle>Something went wrong!</AlertTitle>
    </Alert>
  )
}

export default AlertDestructiveDemo
