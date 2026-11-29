import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'
import { ButtonGroup } from '@/registry/radix/ui/button-group'

const ButtonGroupGhostDemo = () => {
  return (
    <ButtonGroup>
      <Button variant='ghost'>
        <IconPlaceholder
          lucide='SettingsIcon'
          tabler='IconSettings'
          hugeicons='SettingsIcon'
          phosphor='GearIcon'
          remixicon='RiSettings3Line'
        />
        Settings
      </Button>
      <Button variant='ghost'>
        <IconPlaceholder
          lucide='BoxIcon'
          tabler='IconBox'
          hugeicons='Blockchain01Icon'
          phosphor='CubeIcon'
          remixicon='RiBox3Line'
        />
        Dashboard
      </Button>
      <Button variant='ghost'>
        <IconPlaceholder
          lucide='ChartBarBigIcon'
          tabler='IconChartBar'
          hugeicons='ChartBarBigIcon'
          phosphor='ChartBarHorizontalIcon'
          remixicon='RiBarChartHorizontalLine'
        />
        Analytics
      </Button>
    </ButtonGroup>
  )
}

export default ButtonGroupGhostDemo
