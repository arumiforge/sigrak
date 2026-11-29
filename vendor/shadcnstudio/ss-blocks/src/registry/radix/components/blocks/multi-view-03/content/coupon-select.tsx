import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { CouponOption } from '@/components/shadcn-studio/blocks/multi-view-03/multi-view-03'

type CouponSelectProps = {
  id?: string
  label: string
  value: string
  options: CouponOption[]
  onValueChange: (value: string) => void
  className?: string
}

const CouponSelect = ({ id, label, value, options, onValueChange, className }: CouponSelectProps) => (
  <Select
    value={value}
    onValueChange={value => {
      if (value) onValueChange(value)
    }}
  >
    <SelectTrigger id={id} aria-label={label} className={className}>
      <SelectValue>{options.find(option => option.value === value)?.label}</SelectValue>
    </SelectTrigger>
    <SelectContent className='p-1'>
      {options.map(option => (
        <SelectItem key={option.value} value={option.value} className='px-2 py-1.5'>
          {option.label}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
)

export default CouponSelect
