import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { ToggleGroup, ToggleGroupItem } from '@/registry/radix/ui/toggle-group'

const ToggleGroupLayout = () => {
  return (
    <div className='flex items-center justify-center'>
      <ToggleGroup type='single' defaultValue='2' variant='outline' spacing={0}>
        <ToggleGroupItem value='1' aria-label='chart line'>
          <IconPlaceholder
            lucide='ChartLineIcon'
            tabler='IconChartLine'
            hugeicons='Chart03Icon'
            phosphor='ChartLineIcon'
            remixicon='RiLineChartLine'
          />
        </ToggleGroupItem>
        <ToggleGroupItem value='2' aria-label='chart column'>
          <IconPlaceholder
            lucide='ChartNoAxesColumnIcon'
            tabler='IconChartBar'
            hugeicons='Chart01Icon'
            phosphor='ChartBar'
            remixicon='RiBarChartLine'
          />
        </ToggleGroupItem>
        <ToggleGroupItem value='3' aria-label='chart pie'>
          <IconPlaceholder
            lucide='ChartPieIcon'
            tabler='IconChartPie2'
            hugeicons='PieChartIcon'
            phosphor='ChartPieIcon'
            remixicon='RiPieChartLine'
          />
        </ToggleGroupItem>
        <ToggleGroupItem value='4' aria-label='chart scatter'>
          <IconPlaceholder
            lucide='ChartScatterIcon'
            tabler='IconChartScatter'
            hugeicons='ChartScatterIcon'
            phosphor='ChartScatterIcon'
            remixicon='RiBarChartBoxLine'
          />
        </ToggleGroupItem>
      </ToggleGroup>
    </div>
  )
}

export default ToggleGroupLayout
