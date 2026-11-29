import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Toggle } from '@/registry/radix/ui/toggle'

const ToggleOutline = () => {
  return (
    <div className='flex flex-wrap items-center gap-2'>
      <Toggle variant='outline' aria-label='Toggle italic'>
        <IconPlaceholder
          lucide='ItalicIcon'
          tabler='IconItalic'
          hugeicons='TextItalicIcon'
          phosphor='TextItalicIcon'
          remixicon='RiItalic'
        />
        Italic
      </Toggle>
      <Toggle variant='outline' aria-label='Toggle bold'>
        <IconPlaceholder
          lucide='BoldIcon'
          tabler='IconBold'
          hugeicons='TextBoldIcon'
          phosphor='TextBIcon'
          remixicon='RiBold'
        />
        Bold
      </Toggle>
    </div>
  )
}

export default ToggleOutline
