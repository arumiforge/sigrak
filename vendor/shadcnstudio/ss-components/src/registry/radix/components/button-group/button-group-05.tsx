import { Button } from '@/registry/radix/ui/button'
import { ButtonGroup } from '@/registry/radix/ui/button-group'

import DribbbleIcon from '@/assets/svg/dribbble-icon'
import FacebookIcon from '@/assets/svg/facebook-icon'
import InstagramIcon from '@/assets/svg/instagram-icon'
import TwitchIcon from '@/assets/svg/twitch-icon'

const ButtonGroupSocialDemo = () => {
  return (
    <ButtonGroup>
      <Button variant='outline' className='hover:bg-[#9146ff]/10!' asChild>
        <a href='#' rel='noopener noreferrer'>
          <TwitchIcon className='stroke-[#9146ff]' />
          <span className='sr-only'>Twitch</span>
        </a>
      </Button>
      <Button variant='outline' className='hover:bg-[#EA4C89]/10!' asChild>
        <a href='#' rel='noopener noreferrer'>
          <DribbbleIcon className='stroke-[#EA4C89]' />
          <span className='sr-only'>Dribbble</span>
        </a>
      </Button>
      <Button variant='outline' className='hover:bg-[#fb169a]/10!' asChild>
        <a href='#' rel='noopener noreferrer'>
          <InstagramIcon className='stroke-[#fb169a]' />
          <span className='sr-only'>Instagram</span>
        </a>
      </Button>
      <Button variant='outline' className='hover:bg-[#0866ff]/10!' asChild>
        <a href='#' rel='noopener noreferrer'>
          <FacebookIcon className='stroke-[#0866ff]' />
          <span className='sr-only'>Facebook</span>
        </a>
      </Button>
    </ButtonGroup>
  )
}

export default ButtonGroupSocialDemo
