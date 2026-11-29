import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'

const ButtonSaveDemo = () => {
  return (
    <Button className='bg-sky-600/10 text-sky-600 hover:bg-sky-600/20 focus-visible:border-sky-600/40 focus-visible:ring-sky-600/20 dark:bg-sky-400/10 dark:text-sky-400 dark:hover:bg-sky-400/20 dark:focus-visible:border-sky-400/40 dark:focus-visible:ring-sky-400/40'>
      <IconPlaceholder
        lucide='SaveIcon'
        tabler='IconDeviceFloppy'
        hugeicons='FloppyDiskIcon'
        phosphor='FloppyDiskIcon'
        remixicon='RiSaveLine'
      />
      Save
    </Button>
  )
}

export default ButtonSaveDemo
