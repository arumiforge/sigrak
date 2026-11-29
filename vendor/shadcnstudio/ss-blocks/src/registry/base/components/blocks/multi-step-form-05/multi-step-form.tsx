'use client'

import { Fragment, useCallback, useState } from 'react'

import * as Stepperize from '@stepperize/react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'

import ProductDetailsStep from '@/components/shadcn-studio/blocks/multi-step-form-05/product-details-step'
import InventoryPricingStep from '@/components/shadcn-studio/blocks/multi-step-form-05/inventory-pricing-step'
import MediaOrganizationStep from '@/components/shadcn-studio/blocks/multi-step-form-05/media-organization-step'
import ReviewPublishStep from '@/components/shadcn-studio/blocks/multi-step-form-05/review-publish-step'

const { useStepper } = Stepperize.defineStepper(
  { id: 'multi-step-5-product-details', title: 'Product Details', description: 'Basic information' },
  { id: 'multi-step-5-inventory-pricing', title: 'Inventory & Pricing', description: 'Stock and price setup' },
  { id: 'multi-step-5-media-organization', title: 'Media & Organization', description: 'Upload assets and organize' },
  { id: 'multi-step-5-review-publish', title: 'Review & Publish', description: 'Final checks' }
)

export type StepperType = ReturnType<typeof useStepper>

export type ProductFormData = {
  name: string
  sku: string
  category: string
  productType: string
  brand: string
  status: 'active' | 'draft' | 'scheduled' | 'archived'
  shortDescription: string
  description: string
  tags: string[]
  slug: string
  price: string
  compareAtPrice: string
  unitCost: string
  taxClass: string
  currency: string
  trackInventory: boolean
  onHand: string
  reorderPoint: string
  barcode: string
  warehouse: string
  weightKg: string
  lengthCm: string
  widthCm: string
  heightCm: string
  unit: string
  primaryImage: string
  galleryImages: string[]
  videoUrl: string
  collections: string[]
  salesChannels: string[]
  visibility: 'visible' | 'hidden'
  featured: boolean
  publishTiming: 'now' | 'scheduled'
  scheduledAt: Date | undefined
}

export const DEFAULT_PRODUCT_FORM: ProductFormData = {
  name: '',
  sku: '',
  category: 'Electronics',
  productType: 'Physical',
  brand: '',
  status: 'draft',
  shortDescription: '',
  description: '',
  tags: [],
  slug: '',
  price: '',
  compareAtPrice: '',
  unitCost: '',
  taxClass: 'Standard Tax Rate',
  currency: 'USD',
  trackInventory: true,
  onHand: '',
  reorderPoint: '',
  barcode: '',
  warehouse: '',
  weightKg: '',
  lengthCm: '',
  widthCm: '',
  heightCm: '',
  unit: 'each',
  primaryImage: '',
  galleryImages: [],
  videoUrl: '',
  collections: [],
  salesChannels: ['Online Store'],
  visibility: 'visible',
  featured: false,
  publishTiming: 'now',
  scheduledAt: undefined
}

const STEP_ICONS: Record<string, React.ReactNode> = {
  'multi-step-5-product-details': (
    <IconPlaceholder
      lucide='ClipboardListIcon'
      tabler='IconClipboardList'
      hugeicons='Task01Icon'
      phosphor='ClipboardTextIcon'
      remixicon='RiClipboardLine'
    />
  ),
  'multi-step-5-inventory-pricing': (
    <IconPlaceholder
      lucide='WalletIcon'
      tabler='IconWallet'
      hugeicons='WalletIcon'
      phosphor='WalletIcon'
      remixicon='RiWalletLine'
    />
  ),
  'multi-step-5-media-organization': (
    <IconPlaceholder
      lucide='ImagesIcon'
      tabler='IconPhoto'
      hugeicons='GalleryHorizontalEndIcon'
      phosphor='ImagesSquareIcon'
      remixicon='RiGalleryLine'
    />
  ),
  'multi-step-5-review-publish': (
    <IconPlaceholder
      lucide='SquareCheckBigIcon'
      tabler='IconCheckbox'
      hugeicons='CheckmarkSquare04Icon'
      phosphor='CheckSquareIcon'
      remixicon='RiCheckboxLine'
    />
  )
}

const MultiStepForm = () => {
  const stepper = useStepper()
  const currentStep = stepper.lookup.getIndex(stepper.state.current.data.id)

  const [data, setData] = useState<ProductFormData>(DEFAULT_PRODUCT_FORM)
  const [justSaved, setJustSaved] = useState(false)

  const updateField = useCallback(<K extends keyof ProductFormData>(key: K, value: ProductFormData[K]) => {
    setData(prev => ({ ...prev, [key]: value }))
  }, [])

  const handleSaveDraft = () => {
    if (!data.name || !data.sku) {
      stepper.navigation.goTo('multi-step-5-product-details')

      return
    }

    setJustSaved(true)
    setTimeout(() => setJustSaved(false), 2000)
  }

  const handleReset = () => {
    setData(DEFAULT_PRODUCT_FORM)
    stepper.navigation.reset()
  }

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between'>
        <div>
          <h1 className='text-3xl font-bold tracking-tight'>Create Product</h1>
          <p className='text-muted-foreground mt-1 text-sm'>Add a new product to your catalog using a guided setup.</p>
        </div>
        <Button type='button' variant='outline' className='gap-2' onClick={handleSaveDraft}>
          <IconPlaceholder
            lucide='SaveIcon'
            tabler='IconDeviceFloppy'
            hugeicons='FloppyDiskIcon'
            phosphor='FloppyDiskIcon'
            remixicon='RiSaveLine'
          />
          {justSaved ? 'Draft saved' : 'Save draft'}
        </Button>
      </div>

      <nav aria-label='Create product steps'>
        <ScrollArea className='w-full'>
          <ol className='flex items-start justify-between gap-4 pb-3 max-md:flex-col md:items-center'>
            {stepper.state.all.map((step, index, array) => {
              const isComplete = index < currentStep
              const isCurrent = index === currentStep

              return (
                <Fragment key={step.id}>
                  <li className='flex shrink-0 items-center gap-4'>
                    <Button
                      type='button'
                      variant='ghost'
                      className='h-auto shrink-0 cursor-pointer gap-3 rounded-md bg-transparent! p-0! hover:bg-transparent!'
                      onClick={() => stepper.navigation.goTo(step.id)}
                    >
                      <Avatar className='size-9.5 after:border-none'>
                        <AvatarFallback
                          className={cn('text-foreground *:[svg]:size-4', {
                            'bg-primary text-primary-foreground shadow-sm': isCurrent || isComplete
                          })}
                        >
                          {STEP_ICONS[step.id]}
                        </AvatarFallback>
                      </Avatar>
                      <span className='flex flex-col items-start'>
                        <span className='text-sm font-medium'>{step.title}</span>
                        <span className='text-muted-foreground text-xs'>{step.description}</span>
                      </span>
                    </Button>
                  </li>
                  {index < array.length - 1 && (
                    <li className='max-md:hidden'>
                      <IconPlaceholder
                        lucide='ChevronRightIcon'
                        tabler='IconChevronRight'
                        hugeicons='ArrowRight01Icon'
                        phosphor='CaretRightIcon'
                        remixicon='RiArrowRightSLine'
                        className='text-foreground size-4'
                      />
                    </li>
                  )}
                </Fragment>
              )
            })}
          </ol>
          <ScrollBar orientation='horizontal' />
        </ScrollArea>
      </nav>

      {stepper.flow.switch({
        'multi-step-5-product-details': () => (
          <ProductDetailsStep data={data} onChange={updateField} stepper={stepper} />
        ),
        'multi-step-5-inventory-pricing': () => (
          <InventoryPricingStep data={data} onChange={updateField} stepper={stepper} />
        ),
        'multi-step-5-media-organization': () => (
          <MediaOrganizationStep data={data} onChange={updateField} stepper={stepper} />
        ),
        'multi-step-5-review-publish': () => <ReviewPublishStep data={data} stepper={stepper} onReset={handleReset} />
      })}
    </div>
  )
}

export default MultiStepForm
