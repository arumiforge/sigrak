import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Alert, AlertTitle } from '@/registry/radix/ui/alert'

const AlertIndicatorDestructiveDemo = () => {
  return (
    <Alert className='border-destructive bg-destructive/10 text-destructive rounded-none border-0 border-l-6 *:[svg]:row-span-1'>
      <IconPlaceholder
        lucide='UserRoundXIcon'
        tabler='IconUserX'
        hugeicons='UserRemoveIcon'
        phosphor='UserCircleMinusIcon'
        remixicon='RiUserUnfollowLine'
      />
      <AlertTitle>Your request to join the team is denied.</AlertTitle>
    </Alert>
  )
}

export default AlertIndicatorDestructiveDemo
