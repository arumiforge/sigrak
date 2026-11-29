'use client'

import { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Toggle } from '@/registry/radix/ui/toggle'

const ToggleTextPattern = () => {
  const [vote, setVote] = useState(false)
  const [star, setStar] = useState(false)

  return (
    <div className='flex flex-wrap items-center justify-center gap-2'>
      <Toggle variant='outline' aria-label='Like' pressed={vote} onPressedChange={setVote}>
        <IconPlaceholder
          lucide='ArrowBigUpIcon'
          tabler='IconArrowBigUp'
          hugeicons='ArrowUpBigIcon'
          phosphor='ArrowFatUpIcon'
          remixicon='RiArrowUpLine'
          className='group-data-[state=on]/toggle:fill-foreground'
        />
        Upvote {vote ? 28 : 27}
      </Toggle>
      <Toggle variant='outline' aria-label='Star' pressed={star} onPressedChange={setStar}>
        <IconPlaceholder
          lucide='StarIcon'
          tabler='IconStar'
          hugeicons='StarIcon'
          phosphor='StarIcon'
          remixicon='RiStarLine'
          className='group-data-[state=on]/toggle:fill-foreground'
        />
        Github {star ? 1262 : 1261}
      </Toggle>
    </div>
  )
}

export default ToggleTextPattern
