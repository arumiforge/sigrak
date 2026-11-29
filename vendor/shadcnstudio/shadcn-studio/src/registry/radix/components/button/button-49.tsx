import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { CraftButton, CraftButtonIcon, CraftButtonLabel } from '@/registry/radix/ui/craft-button'

const CraftButtonDemo = () => {
  return (
    <CraftButton>
      <CraftButtonLabel>Click me</CraftButtonLabel>
      <CraftButtonIcon>
        <IconPlaceholder
          lucide='ArrowUpRightIcon'
          tabler='IconArrowUpRight'
          hugeicons='ArrowUpRight01Icon'
          phosphor='ArrowUpRightIcon'
          remixicon='RiArrowRightUpLine'
          className='size-3 stroke-2 transition-transform duration-500 group-hover/button:rotate-45'
        />
      </CraftButtonIcon>
    </CraftButton>
  )
}

export default CraftButtonDemo
