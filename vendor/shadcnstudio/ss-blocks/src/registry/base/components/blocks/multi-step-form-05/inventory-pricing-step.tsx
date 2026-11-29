'use client'

import { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import SideCard from '@/components/shadcn-studio/blocks/multi-step-form-05/side-card'
import type { ProductFormData, StepperType } from '@/components/shadcn-studio/blocks/multi-step-form-05/multi-step-form'

type InventoryPricingStepProps = {
  data: ProductFormData
  onChange: <K extends keyof ProductFormData>(key: K, value: ProductFormData[K]) => void
  stepper: StepperType
}

const TAX_CLASS_OPTIONS = ['Standard Tax Rate', 'Reduced Rate', 'Zero Rate', 'Tax Exempt']
const CURRENCY_OPTIONS = ['USD', 'EUR', 'GBP']
const WAREHOUSE_OPTIONS = ['Main Warehouse', 'East Coast DC', 'West Coast DC']

const UNIT_OPTIONS = [
  { label: 'Each', value: 'each' },
  { label: 'Kg', value: 'kg' },
  { label: 'Box', value: 'box' },
  { label: 'Pallet', value: 'pallet' }
]

const RESERVED_QUANTITY = 12

type FieldErrors = Partial<Record<'price', string>>

const InventoryPricingStep = ({ data, onChange, stepper }: InventoryPricingStepProps) => {
  const [errors, setErrors] = useState<FieldErrors>({})

  const price = Number(data.price) || 0
  const unitCost = Number(data.unitCost) || 0
  const onHand = Number(data.onHand) || 0
  const reorderPoint = Number(data.reorderPoint) || 0

  const available = Math.max(onHand - RESERVED_QUANTITY, 0)
  const grossProfit = price - unitCost
  const grossMarginPercent = price > 0 ? Math.round((grossProfit / price) * 100) : 0

  const stockStatus =
    onHand === 0
      ? { label: 'Out of Stock', variant: 'destructive' as const }
      : onHand <= reorderPoint
        ? { label: 'Low Stock', variant: 'outline' as const }
        : { label: 'In Stock', variant: 'secondary' as const }

  const handleNext = () => {
    const nextErrors: FieldErrors = {}

    if (price <= 0) nextErrors.price = 'Base price is required'

    setErrors(nextErrors)

    if (Object.keys(nextErrors).length === 0) stepper.navigation.next()
  }

  return (
    <div className='space-y-6'>
      <div className='grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]'>
        <Card>
          <CardContent className='grid grid-cols-1 gap-6 sm:grid-cols-2'>
            <Field data-invalid={Boolean(errors.price)}>
              <FieldLabel className='gap-0' htmlFor='multi-step-5-price'>
                Base Price <span className='text-destructive'>*</span>
              </FieldLabel>
              <InputGroup>
                <InputGroupAddon>$</InputGroupAddon>
                <InputGroupInput
                  id='multi-step-5-price'
                  type='number'
                  step='0.01'
                  placeholder='0.00'
                  value={data.price}
                  onChange={e => onChange('price', e.target.value)}
                />
              </InputGroup>
              {errors.price && <FieldError errors={[{ message: errors.price }]} />}
            </Field>

            <Field>
              <FieldLabel htmlFor='multi-step-5-compare-at-price'>Compare-at Price</FieldLabel>
              <InputGroup>
                <InputGroupAddon>$</InputGroupAddon>
                <InputGroupInput
                  id='multi-step-5-compare-at-price'
                  type='number'
                  step='0.01'
                  placeholder='0.00'
                  value={data.compareAtPrice}
                  onChange={e => onChange('compareAtPrice', e.target.value)}
                />
              </InputGroup>
            </Field>

            <Field>
              <FieldLabel htmlFor='multi-step-5-unit-cost'>Cost per Item</FieldLabel>
              <InputGroup>
                <InputGroupAddon>$</InputGroupAddon>
                <InputGroupInput
                  id='multi-step-5-unit-cost'
                  type='number'
                  step='0.01'
                  placeholder='0.00'
                  value={data.unitCost}
                  onChange={e => onChange('unitCost', e.target.value)}
                />
              </InputGroup>
            </Field>

            <Field>
              <FieldLabel htmlFor='multi-step-5-tax-class'>Tax Class</FieldLabel>
              <Select
                items={TAX_CLASS_OPTIONS.map(option => ({ label: option, value: option }))}
                value={data.taxClass}
                onValueChange={value => value && onChange('taxClass', value)}
              >
                <SelectTrigger id='multi-step-5-tax-class' className='w-full'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {TAX_CLASS_OPTIONS.map(option => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>

            <Field>
              <FieldLabel htmlFor='multi-step-5-currency'>Currency</FieldLabel>
              <Select
                items={CURRENCY_OPTIONS.map(option => ({ label: option, value: option }))}
                value={data.currency}
                onValueChange={value => value && onChange('currency', value)}
              >
                <SelectTrigger id='multi-step-5-currency' className='w-full'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {CURRENCY_OPTIONS.map(option => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>

            <Field orientation='horizontal' className='rounded-md border p-4 sm:col-span-2'>
              <div className='flex-1 space-y-1'>
                <FieldLabel htmlFor='multi-step-5-track-inventory'>Track Inventory</FieldLabel>
                <FieldDescription>Enable inventory tracking for this product.</FieldDescription>
              </div>
              <Switch
                id='multi-step-5-track-inventory'
                checked={data.trackInventory}
                onCheckedChange={checked => onChange('trackInventory', checked)}
              />
            </Field>

            <Field>
              <FieldLabel htmlFor='multi-step-5-on-hand'>On Hand Quantity</FieldLabel>
              <Input
                id='multi-step-5-on-hand'
                type='number'
                placeholder='0'
                value={data.onHand}
                onChange={e => onChange('onHand', e.target.value)}
              />
              <FieldDescription>Total stock available in your warehouse.</FieldDescription>
            </Field>

            <Field>
              <FieldLabel htmlFor='multi-step-5-reserved'>Reserved</FieldLabel>
              <Input id='multi-step-5-reserved' value={RESERVED_QUANTITY} disabled readOnly />
              <FieldDescription>Quantity allocated to open orders.</FieldDescription>
            </Field>

            <Field>
              <FieldLabel htmlFor='multi-step-5-available'>Available (Calculated)</FieldLabel>
              <Input id='multi-step-5-available' value={available} disabled readOnly />
              <FieldDescription>On hand minus reserved.</FieldDescription>
            </Field>

            <Field>
              <FieldLabel htmlFor='multi-step-5-reorder-point'>Low Stock Threshold</FieldLabel>
              <Input
                id='multi-step-5-reorder-point'
                type='number'
                placeholder='0'
                value={data.reorderPoint}
                onChange={e => onChange('reorderPoint', e.target.value)}
              />
              <FieldDescription>Get notified when stock falls below this level.</FieldDescription>
            </Field>

            <Field>
              <FieldLabel htmlFor='multi-step-5-barcode'>Barcode / UPC</FieldLabel>
              <Input
                id='multi-step-5-barcode'
                placeholder='e.g. 012345678905'
                value={data.barcode}
                onChange={e => onChange('barcode', e.target.value)}
              />
              <FieldDescription>Scan code for POS and inventory systems.</FieldDescription>
            </Field>

            <Field>
              <FieldLabel htmlFor='multi-step-5-warehouse'>Warehouse</FieldLabel>
              <Select
                items={WAREHOUSE_OPTIONS.map(option => ({ label: option, value: option }))}
                value={data.warehouse}
                onValueChange={value => value && onChange('warehouse', value)}
              >
                <SelectTrigger id='multi-step-5-warehouse' className='w-full'>
                  <SelectValue placeholder='Select a warehouse' />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {WAREHOUSE_OPTIONS.map(option => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>

            <Field>
              <FieldLabel htmlFor='multi-step-5-weight'>Weight (kg)</FieldLabel>
              <Input
                id='multi-step-5-weight'
                type='number'
                step='0.01'
                placeholder='0.00'
                value={data.weightKg}
                onChange={e => onChange('weightKg', e.target.value)}
              />
            </Field>

            <Field className='sm:col-span-2'>
              <FieldLabel>Dimensions in cm (L × W × H)</FieldLabel>
              <div className='flex gap-2'>
                <Input
                  type='number'
                  step='0.01'
                  placeholder='Length'
                  aria-label='Length'
                  value={data.lengthCm}
                  onChange={e => onChange('lengthCm', e.target.value)}
                />
                <Input
                  type='number'
                  step='0.01'
                  placeholder='Width'
                  aria-label='Width'
                  value={data.widthCm}
                  onChange={e => onChange('widthCm', e.target.value)}
                />
                <Input
                  type='number'
                  step='0.01'
                  placeholder='Height'
                  aria-label='Height'
                  value={data.heightCm}
                  onChange={e => onChange('heightCm', e.target.value)}
                />
              </div>
            </Field>

            <Field className='sm:col-span-2'>
              <FieldLabel className='gap-0' htmlFor='multi-step-5-unit'>
                Unit <span className='text-destructive'>*</span>
              </FieldLabel>
              <Select items={UNIT_OPTIONS} value={data.unit} onValueChange={value => value && onChange('unit', value)}>
                <SelectTrigger id='multi-step-5-unit' className='w-full'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {UNIT_OPTIONS.map(option => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
          </CardContent>
        </Card>

        <div className='grid h-fit grid-cols-1 gap-4 md:max-xl:grid-cols-2'>
          <SideCard
            title='Stock Summary'
            icon={
              <IconPlaceholder
                lucide='PackageIcon'
                tabler='IconPackage'
                hugeicons='PackageIcon'
                phosphor='PackageIcon'
                remixicon='RiBox3Line'
              />
            }
          >
            <div className='space-y-2 text-sm'>
              <div className='flex items-center justify-between'>
                <span className='text-muted-foreground'>On Hand</span>
                <span className='font-medium'>{onHand}</span>
              </div>
              <div className='flex items-center justify-between'>
                <span className='text-muted-foreground'>Reserved</span>
                <span className='font-medium'>{RESERVED_QUANTITY}</span>
              </div>
              <div className='flex items-center justify-between'>
                <span className='text-muted-foreground'>Available</span>
                <span className='font-medium'>{available}</span>
              </div>
              <div className='flex items-center justify-between'>
                <span className='text-muted-foreground'>Low Stock Threshold</span>
                <span className='font-medium'>{reorderPoint}</span>
              </div>
              <div className='flex items-center justify-between pt-2'>
                <span className='text-muted-foreground'>Stock Status</span>
                <Badge variant={stockStatus.variant}>{stockStatus.label}</Badge>
              </div>
            </div>
          </SideCard>

          <SideCard
            title='Margin Preview'
            icon={
              <IconPlaceholder
                lucide='TrendingUpIcon'
                tabler='IconTrendingUp'
                hugeicons='TradeUpIcon'
                phosphor='TrendUpIcon'
                remixicon='RiArrowRightUpLongLine'
              />
            }
          >
            <div className='space-y-2 text-sm'>
              <div className='flex items-center justify-between'>
                <span className='text-muted-foreground'>Base Price</span>
                <span className='font-medium'>${price.toFixed(2)}</span>
              </div>
              <div className='flex items-center justify-between'>
                <span className='text-muted-foreground'>Cost per Item</span>
                <span className='font-medium'>${unitCost.toFixed(2)}</span>
              </div>
              <div className='flex items-center justify-between'>
                <span className='text-muted-foreground'>Gross Profit</span>
                <span className='font-medium'>${grossProfit.toFixed(2)}</span>
              </div>
              <div className='flex items-center justify-between pt-2'>
                <span className='text-muted-foreground'>Gross Margin</span>
                <Badge variant='secondary'>{grossMarginPercent}%</Badge>
              </div>
              <p className='text-muted-foreground pt-2 text-xs'>
                Margin is calculated before taxes, discounts, and shipping.
              </p>
            </div>
          </SideCard>
        </div>
      </div>

      <div className='flex justify-between'>
        <Button type='button' variant='secondary' onClick={() => stepper.navigation.prev()}>
          <IconPlaceholder
            lucide='ArrowLeftIcon'
            tabler='IconArrowLeft'
            hugeicons='ArrowLeft02Icon'
            phosphor='ArrowLeftIcon'
            remixicon='RiArrowLeftLine'
          />
          Previous
        </Button>
        <Button type='button' onClick={handleNext}>
          Next
          <IconPlaceholder
            lucide='ArrowRightIcon'
            tabler='IconArrowRight'
            hugeicons='ArrowRight02Icon'
            phosphor='ArrowRightIcon'
            remixicon='RiArrowRightLine'
          />
        </Button>
      </div>
    </div>
  )
}

export default InventoryPricingStep
