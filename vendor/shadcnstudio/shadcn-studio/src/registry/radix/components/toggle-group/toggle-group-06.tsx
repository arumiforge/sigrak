import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { ToggleGroup, ToggleGroupItem } from '@/registry/radix/ui/toggle-group'

const ToggleGroupDisable = () => {
  return (
    <ToggleGroup disabled type='multiple' spacing={0}>
      <ToggleGroupItem value='bold' aria-label='Toggle bold'>
        <IconPlaceholder
          lucide='BoldIcon'
          tabler='IconBold'
          hugeicons='TextBoldIcon'
          phosphor='TextBIcon'
          remixicon='RiBold'
        />
      </ToggleGroupItem>
      <ToggleGroupItem value='italic' aria-label='Toggle italic'>
        <IconPlaceholder
          lucide='ItalicIcon'
          tabler='IconItalic'
          hugeicons='TextItalicIcon'
          phosphor='TextItalicIcon'
          remixicon='RiItalic'
        />
      </ToggleGroupItem>
      <ToggleGroupItem value='strikethrough' aria-label='Toggle strikethrough'>
        <IconPlaceholder
          lucide='UnderlineIcon'
          tabler='IconUnderline'
          hugeicons='TextUnderlineIcon'
          phosphor='TextUnderlineIcon'
          remixicon='RiUnderline'
        />
      </ToggleGroupItem>
    </ToggleGroup>
  )
}

export default ToggleGroupDisable
