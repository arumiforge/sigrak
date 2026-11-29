import { ToggleGroup, ToggleGroupItem } from '@/registry/radix/ui/toggle-group'

const ToggleGroupSpacing = () => {
  return (
    <ToggleGroup type='single' size='sm' defaultValue='top' variant='outline'>
      <ToggleGroupItem value='top' aria-label='Toggle top'>
        Top
      </ToggleGroupItem>
      <ToggleGroupItem value='bottom' aria-label='Toggle bottom'>
        Bottom
      </ToggleGroupItem>
      <ToggleGroupItem value='left' aria-label='Toggle left'>
        Left
      </ToggleGroupItem>
      <ToggleGroupItem value='right' aria-label='Toggle right'>
        Right
      </ToggleGroupItem>
    </ToggleGroup>
  )
}

export default ToggleGroupSpacing
