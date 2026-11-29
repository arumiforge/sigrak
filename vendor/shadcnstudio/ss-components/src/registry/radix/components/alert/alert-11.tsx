import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Alert, AlertTitle } from '@/registry/radix/ui/alert'

const AlertIndicatorSuccessDemo = () => {
  return (
    <Alert className='rounded-md border-l-6 border-green-600 bg-green-600/10 text-green-600 dark:border-green-400 dark:bg-green-400/10 dark:text-green-400 *:[svg]:row-span-1'>
      <IconPlaceholder
        lucide='UserCheckIcon'
        tabler='IconUserCheck'
        hugeicons='UserCheck01Icon'
        phosphor='UserCirclePlusIcon'
        remixicon='RiUserFollowLine'
      />
      <AlertTitle>Your request to join the team is approved.</AlertTitle>
    </Alert>
  )
}

export default AlertIndicatorSuccessDemo
