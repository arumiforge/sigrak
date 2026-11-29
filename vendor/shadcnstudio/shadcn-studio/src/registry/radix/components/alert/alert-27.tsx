import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Alert, AlertDescription, AlertTitle } from '@/registry/radix/ui/alert'

const AlertSolidSuccessDemo = () => {
  return (
    <Alert className='border-none bg-green-600 text-white dark:bg-green-400'>
      <IconPlaceholder
        lucide='CheckCheckIcon'
        tabler='IconChecks'
        hugeicons='TickDouble02Icon'
        phosphor='ChecksIcon'
        remixicon='RiCheckDoubleLine'
      />
      <AlertTitle>Profile updated</AlertTitle>
      <AlertDescription className='text-white/80'>Your changes have been saved successfully.</AlertDescription>
    </Alert>
  )
}

export default AlertSolidSuccessDemo
