import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/base/ui/button'

const IconButtonDemo = () => {
  return (
    <Button variant='outline' size='icon'>
      <IconPlaceholder
        lucide='BookmarkIcon'
        tabler='IconBookmark'
        hugeicons='Bookmark02Icon'
        phosphor='BookmarkSimpleIcon'
        remixicon='RiBookmarkLine'
      />
      <span className='sr-only'>Bookmark</span>
    </Button>
  )
}

export default IconButtonDemo
