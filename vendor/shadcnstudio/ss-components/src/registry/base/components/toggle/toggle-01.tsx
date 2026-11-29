import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Toggle } from '@/registry/base/ui/toggle'

const ToggleDemo = () => {
  return (
    <Toggle aria-label='Toggle bookmark' variant='outline'>
      <IconPlaceholder
        lucide='BookmarkIcon'
        tabler='IconBookmark'
        hugeicons='Bookmark02Icon'
        phosphor='BookmarkSimpleIcon'
        remixicon='RiBookmarkLine'
        className='group-aria-pressed/toggle:fill-foreground'
      />
      Bookmark
    </Toggle>
  )
}

export default ToggleDemo
