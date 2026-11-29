'use client'

import { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import TagInput from '@/components/shadcn-studio/blocks/multi-step-form-05/tag-input'
import SideCard from '@/components/shadcn-studio/blocks/multi-step-form-05/side-card'
import type { ProductFormData, StepperType } from '@/components/shadcn-studio/blocks/multi-step-form-05/multi-step-form'

type ProductDetailsStepProps = {
  data: ProductFormData
  onChange: <K extends keyof ProductFormData>(key: K, value: ProductFormData[K]) => void
  stepper: StepperType
}

const CATEGORY_OPTIONS = ['Electronics', 'Clothing', 'Sports', 'Home & Garden', 'Books', 'Packaging Supplies']

const STATUS_OPTIONS = [
  { label: 'Active', value: 'active' },
  { label: 'Draft', value: 'draft' },
  { label: 'Scheduled', value: 'scheduled' },
  { label: 'Archived', value: 'archived' }
]

const PRODUCT_TIPS = [
  'Use a clear, descriptive product name.',
  'Choose the most relevant category.',
  'Add a short description for quick overview.',
  'Include a detailed description for buyers.',
  'Use tags to improve product discoverability.'
]

type FieldErrors = Partial<Record<'name' | 'sku', string>>

const ProductDetailsStep = ({ data, onChange, stepper }: ProductDetailsStepProps) => {
  const [errors, setErrors] = useState<FieldErrors>({})

  const statusLabel = STATUS_OPTIONS.find(option => option.value === data.status)?.label ?? 'Draft'

  const handleNext = () => {
    const nextErrors: FieldErrors = {}

    if (!data.name.trim()) nextErrors.name = 'Product name is required'
    if (!data.sku.trim()) nextErrors.sku = 'SKU is required'

    setErrors(nextErrors)

    if (Object.keys(nextErrors).length === 0) stepper.navigation.next()
  }

  return (
    <div className='space-y-6'>
      <div className='grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]'>
        <Card>
          <CardContent className='grid grid-cols-1 gap-6 sm:grid-cols-2'>
            <Field data-invalid={Boolean(errors.name)}>
              <FieldLabel className='gap-0' htmlFor='multi-step-5-product-name'>
                Product Name <span className='text-destructive'>*</span>
              </FieldLabel>
              <Input
                id='multi-step-5-product-name'
                placeholder='e.g. Wireless Bluetooth Headphones'
                value={data.name}
                onChange={e => onChange('name', e.target.value)}
              />
              {errors.name && <FieldError errors={[{ message: errors.name }]} />}
            </Field>

            <Field data-invalid={Boolean(errors.sku)}>
              <FieldLabel className='gap-0' htmlFor='multi-step-5-product-sku'>
                SKU <span className='text-destructive'>*</span>
              </FieldLabel>
              <Input
                id='multi-step-5-product-sku'
                placeholder='e.g. WBH-1001'
                value={data.sku}
                onChange={e => onChange('sku', e.target.value)}
              />
              {errors.sku && <FieldError errors={[{ message: errors.sku }]} />}
            </Field>

            <Field>
              <FieldLabel className='gap-0' htmlFor='multi-step-5-product-category'>
                Category <span className='text-destructive'>*</span>
              </FieldLabel>
              <Select
                items={CATEGORY_OPTIONS.map(category => ({ label: category, value: category }))}
                value={data.category}
                onValueChange={value => value && onChange('category', value)}
              >
                <SelectTrigger id='multi-step-5-product-category' className='w-full'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {CATEGORY_OPTIONS.map(category => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>

            <Field>
              <FieldLabel htmlFor='multi-step-5-product-brand'>Brand/Vendor</FieldLabel>
              <Input
                id='multi-step-5-product-brand'
                placeholder='e.g. Acme Audio'
                value={data.brand}
                onChange={e => onChange('brand', e.target.value)}
              />
            </Field>

            <Field>
              <FieldLabel htmlFor='multi-step-5-product-type'>Product Type</FieldLabel>
              <Input
                id='multi-step-5-product-type'
                placeholder='e.g. Physical'
                value={data.productType}
                onChange={e => onChange('productType', e.target.value)}
              />
            </Field>

            <Field>
              <FieldLabel className='gap-0' htmlFor='multi-step-5-product-status'>
                Status <span className='text-destructive'>*</span>
              </FieldLabel>
              <Select
                items={STATUS_OPTIONS}
                value={data.status}
                onValueChange={value => value && onChange('status', value as ProductFormData['status'])}
              >
                <SelectTrigger id='multi-step-5-product-status' className='w-full'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {STATUS_OPTIONS.map(option => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>

            <Field className='sm:col-span-2'>
              <FieldLabel htmlFor='multi-step-5-product-short-description'>Short Description</FieldLabel>
              <Textarea
                id='multi-step-5-product-short-description'
                placeholder='A quick summary shown in listings'
                rows={3}
                maxLength={160}
                value={data.shortDescription}
                onChange={e => onChange('shortDescription', e.target.value)}
              />
              <div className='flex justify-end'>
                <span className='text-muted-foreground text-xs'>{data.shortDescription.length} / 160</span>
              </div>
            </Field>

            <Field className='sm:col-span-2'>
              <FieldLabel htmlFor='multi-step-5-product-tags'>Tags</FieldLabel>
              <TagInput
                id='multi-step-5-product-tags'
                value={data.tags}
                onChange={value => onChange('tags', value)}
                placeholder='Add a tag and press Enter'
              />
            </Field>

            <Field className='sm:col-span-2'>
              <FieldLabel htmlFor='multi-step-5-product-description'>Full Description</FieldLabel>
              <Textarea
                id='multi-step-5-product-description'
                placeholder='Describe the product in detail for buyers'
                rows={6}
                maxLength={2000}
                value={data.description}
                onChange={e => onChange('description', e.target.value)}
              />
              <div className='flex justify-end'>
                <span className='text-muted-foreground text-xs'>{data.description.length} / 2000</span>
              </div>
            </Field>

            <Field className='sm:col-span-2'>
              <FieldLabel htmlFor='multi-step-5-product-slug'>Product URL Slug</FieldLabel>
              <Input
                id='multi-step-5-product-slug'
                placeholder='e.g. wireless-bluetooth-headphones'
                value={data.slug}
                onChange={e => onChange('slug', e.target.value)}
              />
            </Field>
          </CardContent>
        </Card>

        <div className='grid h-fit grid-cols-1 gap-4 md:max-xl:grid-cols-2'>
          <SideCard
            title='Product Tips'
            icon={
              <IconPlaceholder
                lucide='LightbulbIcon'
                tabler='IconBulb'
                hugeicons='BulbIcon'
                phosphor='LightbulbIcon'
                remixicon='RiLightbulbLine'
              />
            }
          >
            <ul className='text-muted-foreground list-disc space-y-2 pl-4 text-sm'>
              {PRODUCT_TIPS.map(tip => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </SideCard>

          <SideCard
            title='Preview (Draft)'
            icon={
              <IconPlaceholder
                lucide='SparklesIcon'
                tabler='IconSparkles'
                hugeicons='SparklesIcon'
                phosphor='SparkleIcon'
                remixicon='RiSparkling2Line'
              />
            }
          >
            <div className='flex items-start gap-3'>
              <div className='bg-muted flex size-12 shrink-0 items-center justify-center rounded-md'>
                <IconPlaceholder
                  lucide='PackageIcon'
                  tabler='IconPackage'
                  hugeicons='PackageIcon'
                  phosphor='PackageIcon'
                  remixicon='RiBox3Line'
                  className='text-muted-foreground size-5'
                />
              </div>
              <div className='min-w-0 flex-1 space-y-1'>
                <p className='truncate text-sm font-medium'>{data.name || 'Untitled product'}</p>
                <p className='text-muted-foreground text-xs'>{data.sku || 'No SKU yet'}</p>
                <div className='flex flex-wrap items-center gap-1.5 pt-1'>
                  <Badge variant='secondary'>{statusLabel}</Badge>
                  {data.category && <Badge variant='outline'>{data.category}</Badge>}
                  {data.brand && <Badge variant='outline'>{data.brand}</Badge>}
                </div>
              </div>
            </div>
          </SideCard>
        </div>
      </div>

      <div className='flex justify-end'>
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

export default ProductDetailsStep
