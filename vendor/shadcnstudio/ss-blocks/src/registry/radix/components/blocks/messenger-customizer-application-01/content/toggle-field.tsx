'use client'

// Component Imports
import { Field, FieldContent, FieldDescription, FieldLabel } from '@/components/ui/field'
import { Switch } from '@/components/ui/switch'

const ToggleField = ({
  id,
  title,
  description,
  checked,
  onCheckedChange,
  disabled
}: {
  id: string
  title: string
  description: string
  checked: boolean
  onCheckedChange?: (checked: boolean) => void
  disabled?: boolean
}) => (
  <Field orientation='horizontal' data-disabled={disabled ? 'true' : undefined}>
    <FieldContent>
      <FieldLabel htmlFor={id}>{title}</FieldLabel>
      <FieldDescription>{description}</FieldDescription>
    </FieldContent>
    <Switch
      id={id}
      checked={checked}
      onCheckedChange={onCheckedChange}
      disabled={disabled}
      className='dark:[&_[data-slot=switch-thumb][data-unchecked]]:bg-foreground dark:[&_[data-slot=switch-thumb][data-checked]]:bg-primary-foreground'
    />
  </Field>
)

export default ToggleField
