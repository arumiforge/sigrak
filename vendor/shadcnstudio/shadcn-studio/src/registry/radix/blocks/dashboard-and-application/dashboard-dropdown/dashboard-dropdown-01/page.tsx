import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'

import LanguageDropdown from '@/registry/radix/components/blocks/dropdown-language'

const DropdownPage = () => {
  return (
    <div className='flex h-70 items-start justify-center p-8'>
      <LanguageDropdown
        defaultOpen
        align='center'
        trigger={
          <Button variant='outline' size='icon'>
            <IconPlaceholder
              lucide='LanguagesIcon'
              tabler='IconLanguage'
              hugeicons='LanguageCircleIcon'
              phosphor='TranslateIcon'
              remixicon='RiTranslate2'
            />
          </Button>
        }
      />
    </div>
  )
}

export default DropdownPage
