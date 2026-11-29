import { Label } from '@/registry/base/ui/label'
import { Switch } from '@/registry/base/ui/switch'

const SwitchLabelDemo = () => {
  return (
    <div className='flex items-center space-x-2'>
      <Switch id='do-not-disturb' />
      <Label htmlFor='do-not-disturb'>Do Not Disturb</Label>
    </div>
  )
}

export default SwitchLabelDemo
