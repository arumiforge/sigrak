import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Alert, AlertDescription, AlertTitle } from '@/registry/radix/ui/alert'

const AlertSolidDestructiveDemo = () => {
  return (
    <Alert className='bg-destructive dark:bg-destructive/60 border-none text-white'>
      <IconPlaceholder
        lucide='TriangleAlertIcon'
        tabler='IconAlertTriangle'
        hugeicons='AlertIcon'
        phosphor='WarningIcon'
        remixicon='RiAlertLine'
      />
      <AlertTitle>Couldn&apos;t save changes</AlertTitle>
      <AlertDescription className='text-white/80'>Please try again or reload the page.</AlertDescription>
    </Alert>
  )
}

export default AlertSolidDestructiveDemo
