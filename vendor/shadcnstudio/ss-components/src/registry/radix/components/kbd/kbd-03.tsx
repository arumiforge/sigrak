import { Kbd, KbdGroup } from '@/registry/radix/ui/kbd'
import { Button } from '@/registry/radix/ui/button'
import { ButtonGroup } from '@/registry/radix/ui/button-group'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/registry/radix/ui/tooltip'

const KbdTooltipDemo = () => {
  return (
    <div className='flex flex-wrap gap-4'>
      <ButtonGroup>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant='outline'>Format</Button>
          </TooltipTrigger>
          <TooltipContent>
            Format document
            <KbdGroup>
              <Kbd>Shift</Kbd>
              <Kbd>Alt</Kbd>
              <Kbd>F</Kbd>
            </KbdGroup>
          </TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant='outline'>Run</Button>
          </TooltipTrigger>
          <TooltipContent>
            Run file
            <KbdGroup>
              <Kbd>Ctrl</Kbd>
              <Kbd>R</Kbd>
            </KbdGroup>
          </TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant='outline'>Find</Button>
          </TooltipTrigger>
          <TooltipContent>
            Find in file
            <KbdGroup>
              <Kbd>Ctrl</Kbd>
              <Kbd>F</Kbd>
            </KbdGroup>
          </TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant='outline'>Command Palette</Button>
          </TooltipTrigger>
          <TooltipContent>
            Open Command Palette
            <KbdGroup>
              <Kbd>Ctrl</Kbd>
              <Kbd>Shift</Kbd>
              <Kbd>P</Kbd>
            </KbdGroup>
          </TooltipContent>
        </Tooltip>
      </ButtonGroup>
    </div>
  )
}

export default KbdTooltipDemo
