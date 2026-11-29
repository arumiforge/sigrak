import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import SearchDialog from '@/components/shadcn-studio/blocks/dialog-search'

const DialogPage = () => {
  return (
    <div className='flex h-dvh items-start justify-center p-8'>
      <SearchDialog
        defaultOpen
        trigger={
          <Button variant='outline' size='icon'>
            <IconPlaceholder
              lucide='SearchIcon'
              tabler='IconSearch'
              hugeicons='SearchIcon'
              phosphor='MagnifyingGlassIcon'
              remixicon='RiSearchLine'
            />
            <span className='sr-only'>Search</span>
          </Button>
        }
      />
    </div>
  )
}

export default DialogPage
