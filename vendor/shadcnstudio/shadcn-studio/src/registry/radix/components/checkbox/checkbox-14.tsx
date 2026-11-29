import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Checkbox } from '@/registry/radix/ui/checkbox'
import { Label } from '@/registry/radix/ui/label'

const skills = [
  {
    label: 'Web Development',
    icon: (
      <IconPlaceholder
        lucide='CodeIcon'
        tabler='IconCode'
        hugeicons='CodeIcon'
        phosphor='CodeSimpleIcon'
        remixicon='RiCodeLine'
      />
    )
  },
  {
    label: 'Data Analysis',
    icon: (
      <IconPlaceholder
        lucide='ChartPieIcon'
        tabler='IconChartPie2'
        hugeicons='PieChartIcon'
        phosphor='ChartPieIcon'
        remixicon='RiPieChartLine'
      />
    )
  },
  {
    label: 'Graphic Design',
    icon: (
      <IconPlaceholder
        lucide='PaletteIcon'
        tabler='IconPalette'
        hugeicons='PaintBoardIcon'
        phosphor='PaletteIcon'
        remixicon='RiPaletteLine'
      />
    )
  }
]

const CheckboxListGroupDemo = () => {
  return (
    <ul className='flex w-full flex-col divide-y rounded-md border'>
      {skills.map(({ label, icon }) => (
        <li key={label}>
          <Label htmlFor={label} className='flex items-center justify-between gap-2 px-5 py-3'>
            <span className='flex items-center gap-2 *:[svg]:size-4'>
              {icon} {label}
            </span>
            <Checkbox id={label} />
          </Label>
        </li>
      ))}
    </ul>
  )
}

export default CheckboxListGroupDemo
