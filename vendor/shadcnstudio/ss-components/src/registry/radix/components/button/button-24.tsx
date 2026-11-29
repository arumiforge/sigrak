import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'

const ButtonPermissionsDemo = () => {
  return (
    <div className='flex flex-wrap items-center gap-4'>
      <Button variant='destructive'>
        Reject
        <IconPlaceholder
          lucide='ShieldXIcon'
          tabler='IconShieldX'
          hugeicons='KnightShieldIcon'
          phosphor='ShieldSlashIcon'
          remixicon='RiShieldCrossLine'
        />
      </Button>
      <Button className='bg-green-600/10 text-green-600 hover:bg-green-600/20 focus-visible:border-green-600/40 focus-visible:ring-green-600/20 dark:bg-green-400/10 dark:text-green-400 dark:hover:bg-green-400/20 dark:focus-visible:border-green-400/40 dark:focus-visible:ring-green-400/40'>
        Approve
        <IconPlaceholder
          lucide='ShieldCheckIcon'
          tabler='IconShieldCheck'
          hugeicons='ShieldCheck'
          phosphor='ShieldCheckIcon'
          remixicon='RiShieldKeyholeLine'
        />
      </Button>
    </div>
  )
}

export default ButtonPermissionsDemo
