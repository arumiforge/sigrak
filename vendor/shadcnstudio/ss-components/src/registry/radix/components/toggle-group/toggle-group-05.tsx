import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { ToggleGroup, ToggleGroupItem } from '@/registry/radix/ui/toggle-group'

const ToggleGroupVertical = () => {
  return (
    <ToggleGroup type='single' variant='outline' orientation='vertical' defaultValue='layout' spacing={0}>
      <ToggleGroupItem value='col' aria-label='Toggle columns'>
        <IconPlaceholder
          lucide='Columns2Icon'
          tabler='IconColumns2'
          hugeicons='Columns2'
          phosphor='SquareSplitHorizontalIcon'
          remixicon='RiLayoutColumnLine'
        />
      </ToggleGroupItem>
      <ToggleGroupItem value='layout' aria-label='Toggle layout'>
        <IconPlaceholder
          lucide='LayoutGridIcon'
          tabler='IconLayoutGrid'
          hugeicons='GridViewIcon'
          phosphor='SquaresFourIcon'
          remixicon='RiFunctionLine'
        />
      </ToggleGroupItem>
      <ToggleGroupItem value='list' aria-label='Toggle list'>
        <IconPlaceholder
          lucide='ListIcon'
          tabler='IconList'
          hugeicons='LeftToRightListBulletIcon'
          phosphor='ListIcon'
          remixicon='RiListUnordered'
        />
      </ToggleGroupItem>
    </ToggleGroup>
  )
}

export default ToggleGroupVertical
