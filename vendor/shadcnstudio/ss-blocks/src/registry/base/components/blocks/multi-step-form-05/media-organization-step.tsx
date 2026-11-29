'use client'

import { useEffect, useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { formatBytes, useFileUpload } from '@/hooks/use-file-upload'
import TagInput from '@/components/shadcn-studio/blocks/multi-step-form-05/tag-input'
import SideCard from '@/components/shadcn-studio/blocks/multi-step-form-05/side-card'
import type { ProductFormData, StepperType } from '@/components/shadcn-studio/blocks/multi-step-form-05/multi-step-form'

type MediaOrganizationStepProps = {
  data: ProductFormData
  onChange: <K extends keyof ProductFormData>(key: K, value: ProductFormData[K]) => void
  stepper: StepperType
}

const VISIBILITY_OPTIONS = [
  { label: 'Visible (Public)', value: 'visible' },
  { label: 'Hidden', value: 'hidden' }
]

const MEDIA_GUIDELINES = [
  'Use high-quality, well-lit images.',
  'Recommended size: 2000 x 2000px.',
  'Use a clean background and center the product.',
  'First image will be used as the cover.',
  'Videos should be under 60 seconds.'
]

type FieldErrors = Partial<Record<'primaryImage', string>>

const MediaOrganizationStep = ({ data, onChange, stepper }: MediaOrganizationStepProps) => {
  const [errors, setErrors] = useState<FieldErrors>({})

  const [primaryImageState, primaryImageActions] = useFileUpload({
    maxFiles: 1,
    accept: 'image/*'
  })

  const [galleryState, galleryActions] = useFileUpload({
    maxFiles: 8,
    multiple: true,
    accept: 'image/*'
  })

  useEffect(() => {
    onChange('primaryImage', primaryImageState.files[0]?.preview ?? '')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [primaryImageState.files])

  useEffect(() => {
    onChange('galleryImages', galleryState.files.map(file => file.preview ?? '').filter(Boolean))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [galleryState.files])

  const handleNext = () => {
    const nextErrors: FieldErrors = {}

    if (!data.primaryImage) nextErrors.primaryImage = 'A primary image is required'

    setErrors(nextErrors)

    if (Object.keys(nextErrors).length === 0) stepper.navigation.next()
  }

  return (
    <div className='space-y-6'>
      <div className='grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]'>
        <div className='space-y-6'>
          <Card>
            <CardContent className='grid h-fit grid-cols-1 gap-6 lg:grid-cols-2'>
              <Field data-invalid={Boolean(errors.primaryImage)}>
                <FieldLabel htmlFor='multi-step-5-primary-image'>
                  Primary Image <span className='text-destructive'>*</span>
                </FieldLabel>
                <div
                  role='button'
                  tabIndex={0}
                  onClick={primaryImageActions.openFileDialog}
                  onDragEnter={primaryImageActions.handleDragEnter}
                  onDragLeave={primaryImageActions.handleDragLeave}
                  onDragOver={primaryImageActions.handleDragOver}
                  onDrop={primaryImageActions.handleDrop}
                  data-dragging={primaryImageState.isDragging || undefined}
                  className='border-input data-[dragging=true]:bg-accent/50 flex min-h-40 flex-col items-center justify-center gap-3 rounded-md border border-dashed p-6 text-center'
                >
                  <input
                    {...primaryImageActions.getInputProps()}
                    id='multi-step-5-primary-image'
                    className='sr-only'
                    aria-label='Upload primary image'
                  />
                  <IconPlaceholder
                    lucide='UploadIcon'
                    tabler='IconUpload'
                    hugeicons='Upload01Icon'
                    phosphor='UploadSimpleIcon'
                    remixicon='RiUpload2Line'
                    className='size-8 stroke-1'
                  />
                  <div>
                    <p className='font-medium'>Drag & drop an image or click to upload</p>
                    <p className='text-muted-foreground text-sm'>Recommended: 2000 x 2000px (1:1)</p>
                  </div>
                  <Button type='button' variant='outline' size='sm' onClick={primaryImageActions.openFileDialog}>
                    Choose file
                  </Button>
                </div>

                {primaryImageState.files.length > 0 && (
                  <div className='space-y-2'>
                    {primaryImageState.files.map(file => (
                      <div key={file.id} className='bg-muted flex items-center justify-between gap-3 rounded-md p-3'>
                        <div className='flex min-w-0 items-center gap-3'>
                          <div className='bg-background flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md'>
                            {file.preview ? (
                              <img src={file.preview} alt={file.file.name} className='size-full object-cover' />
                            ) : (
                              <IconPlaceholder
                                lucide='FileTextIcon'
                                tabler='IconFileText'
                                hugeicons='File02Icon'
                                phosphor='FileTextIcon'
                                remixicon='RiFileTextLine'
                                className='size-5'
                              />
                            )}
                          </div>
                          <div className='min-w-0'>
                            <p className='truncate text-sm font-medium'>{file.file.name}</p>
                            <p className='text-muted-foreground text-xs'>{formatBytes(file.file.size)}</p>
                          </div>
                        </div>
                        <Button
                          type='button'
                          variant='ghost'
                          size='icon'
                          onClick={() => primaryImageActions.removeFile(file.id)}
                          aria-label='Remove file'
                        >
                          <IconPlaceholder
                            lucide='XIcon'
                            tabler='IconX'
                            hugeicons='Cancel01Icon'
                            phosphor='XIcon'
                            remixicon='RiCloseLine'
                          />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}

                {primaryImageState.errors.length > 0 && (
                  <div className='text-destructive flex items-center gap-1 text-xs' role='alert'>
                    <IconPlaceholder
                      lucide='AlertCircleIcon'
                      tabler='IconExclamationCircle'
                      hugeicons='CircleAlert'
                      phosphor='WarningCircleIcon'
                      remixicon='RiErrorWarningLine'
                      className='size-3 shrink-0'
                    />
                    <span>{primaryImageState.errors[0]}</span>
                  </div>
                )}

                {errors.primaryImage && <FieldError errors={[{ message: errors.primaryImage }]} />}
              </Field>

              <Field>
                <FieldLabel htmlFor='multi-step-5-gallery-images'>Gallery Images</FieldLabel>
                <div
                  role='button'
                  tabIndex={0}
                  onClick={galleryActions.openFileDialog}
                  onDragEnter={galleryActions.handleDragEnter}
                  onDragLeave={galleryActions.handleDragLeave}
                  onDragOver={galleryActions.handleDragOver}
                  onDrop={galleryActions.handleDrop}
                  data-dragging={galleryState.isDragging || undefined}
                  className='border-input data-[dragging=true]:bg-accent/50 flex min-h-32 flex-col items-center justify-center gap-3 rounded-md border border-dashed p-6 text-center'
                >
                  <input
                    {...galleryActions.getInputProps()}
                    id='multi-step-5-gallery-images'
                    className='sr-only'
                    aria-label='Upload gallery images'
                  />
                  <IconPlaceholder
                    lucide='ImagesIcon'
                    tabler='IconPhoto'
                    hugeicons='GalleryHorizontalEndIcon'
                    phosphor='ImagesSquareIcon'
                    remixicon='RiGalleryLine'
                    className='size-8 stroke-1'
                  />
                  <div>
                    <p className='font-medium'>Drag & drop images or click to upload</p>
                    <p className='text-muted-foreground text-sm'>Add up to 8 images to showcase this product.</p>
                  </div>
                  <Button type='button' variant='outline' size='icon' onClick={galleryActions.openFileDialog}>
                    <IconPlaceholder
                      lucide='PlusIcon'
                      tabler='IconPlus'
                      hugeicons='PlusSignIcon'
                      phosphor='PlusIcon'
                      remixicon='RiAddLine'
                    />
                  </Button>
                </div>

                {galleryState.files.length > 0 && (
                  <div className='grid grid-cols-4 gap-2'>
                    {galleryState.files.map(file => (
                      <div key={file.id} className='group relative aspect-square overflow-hidden rounded-md'>
                        {file.preview ? (
                          <img src={file.preview} alt={file.file.name} className='size-full object-cover' />
                        ) : (
                          <div className='bg-muted flex size-full items-center justify-center'>
                            <IconPlaceholder
                              lucide='FileTextIcon'
                              tabler='IconFileText'
                              hugeicons='File02Icon'
                              phosphor='FileTextIcon'
                              remixicon='RiFileTextLine'
                              className='text-muted-foreground size-5'
                            />
                          </div>
                        )}
                        <Button
                          type='button'
                          variant='destructive'
                          size='icon'
                          className='absolute top-1 right-1 size-6 opacity-0 group-hover:opacity-100'
                          onClick={() => galleryActions.removeFile(file.id)}
                          aria-label='Remove file'
                        >
                          <IconPlaceholder
                            lucide='XIcon'
                            tabler='IconX'
                            hugeicons='Cancel01Icon'
                            phosphor='XIcon'
                            remixicon='RiCloseLine'
                            className='size-3'
                          />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}

                {galleryState.errors.length > 0 && (
                  <div className='text-destructive flex items-center gap-1 text-xs' role='alert'>
                    <IconPlaceholder
                      lucide='AlertCircleIcon'
                      tabler='IconExclamationCircle'
                      hugeicons='CircleAlert'
                      phosphor='WarningCircleIcon'
                      remixicon='RiErrorWarningLine'
                      className='size-3 shrink-0'
                    />
                    <span>{galleryState.errors[0]}</span>
                  </div>
                )}
              </Field>
            </CardContent>
          </Card>

          <Card>
            <CardContent className='grid grid-cols-1 gap-6 sm:grid-cols-2'>
              <Field className='sm:col-span-2'>
                <FieldLabel htmlFor='multi-step-5-video-url'>Video URL</FieldLabel>
                <InputGroup>
                  <InputGroupAddon>
                    <IconPlaceholder
                      lucide='LinkIcon'
                      tabler='IconLink'
                      hugeicons='Link02Icon'
                      phosphor='LinkIcon'
                      remixicon='RiLinkM'
                    />
                  </InputGroupAddon>
                  <InputGroupInput
                    id='multi-step-5-video-url'
                    placeholder='https://example.com/product-video'
                    value={data.videoUrl}
                    onChange={e => onChange('videoUrl', e.target.value)}
                  />
                </InputGroup>
              </Field>

              <Field>
                <FieldLabel htmlFor='multi-step-5-collections'>Collections</FieldLabel>
                <TagInput
                  id='multi-step-5-collections'
                  value={data.collections}
                  onChange={value => onChange('collections', value)}
                  placeholder='Add a collection'
                />
              </Field>

              <Field>
                <FieldLabel htmlFor='multi-step-5-sales-channels'>Sales Channels</FieldLabel>
                <TagInput
                  id='multi-step-5-sales-channels'
                  value={data.salesChannels}
                  onChange={value => onChange('salesChannels', value)}
                  placeholder='Add a sales channel'
                />
              </Field>

              <Field>
                <FieldLabel htmlFor='multi-step-5-category-confirmed'>Category (Confirmed)</FieldLabel>
                <Input id='multi-step-5-category-confirmed' value={data.category} disabled readOnly />
              </Field>

              <Field>
                <FieldLabel className='gap-0' htmlFor='multi-step-5-visibility'>
                  Visibility <span className='text-destructive'>*</span>
                </FieldLabel>
                <Select
                  items={VISIBILITY_OPTIONS}
                  value={data.visibility}
                  onValueChange={value => value && onChange('visibility', value as ProductFormData['visibility'])}
                >
                  <SelectTrigger id='multi-step-5-visibility' className='w-full'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {VISIBILITY_OPTIONS.map(option => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>

              <Field orientation='horizontal' className='rounded-md border p-4 sm:col-span-2'>
                <div className='flex-1 space-y-1'>
                  <FieldLabel htmlFor='multi-step-5-featured'>Featured Product</FieldLabel>
                  <FieldDescription>Show this product on the storefront home page.</FieldDescription>
                </div>
                <Switch
                  id='multi-step-5-featured'
                  checked={data.featured}
                  onCheckedChange={checked => onChange('featured', checked)}
                />
              </Field>
            </CardContent>
          </Card>
        </div>

        <div className='grid h-fit grid-cols-1 gap-4 md:max-xl:grid-cols-2'>
          <SideCard
            title='Media Guidelines'
            icon={
              <IconPlaceholder
                lucide='ImageIcon'
                tabler='IconPhoto'
                hugeicons='Image02Icon'
                phosphor='ImageIcon'
                remixicon='RiImageLine'
              />
            }
          >
            <ul className='text-muted-foreground list-disc space-y-2 pl-4 text-sm'>
              {MEDIA_GUIDELINES.map(guideline => (
                <li key={guideline}>{guideline}</li>
              ))}
            </ul>
          </SideCard>

          <SideCard
            title='Gallery Preview (Live)'
            icon={
              <IconPlaceholder
                lucide='ImagesIcon'
                tabler='IconPhoto'
                hugeicons='GalleryHorizontalEndIcon'
                phosphor='ImagesSquareIcon'
                remixicon='RiGalleryLine'
              />
            }
          >
            <div className='space-y-3'>
              {data.primaryImage ? (
                <div className='aspect-square w-full overflow-hidden rounded-md'>
                  <img src={data.primaryImage} alt='Primary product' className='size-full object-cover' />
                </div>
              ) : (
                <div className='bg-muted flex aspect-square w-full items-center justify-center rounded-md'>
                  <IconPlaceholder
                    lucide='ImageIcon'
                    tabler='IconPhoto'
                    hugeicons='Image02Icon'
                    phosphor='ImageIcon'
                    remixicon='RiImageLine'
                    className='text-muted-foreground size-8'
                  />
                </div>
              )}

              <div className='grid grid-cols-4 gap-2'>
                {data.galleryImages.length > 0
                  ? data.galleryImages.map((image, index) => (
                      <div key={`${image}-${index}`} className='aspect-square w-full overflow-hidden rounded-md'>
                        <img src={image} alt={`Gallery ${index + 1}`} className='size-full object-cover' />
                      </div>
                    ))
                  : Array.from({ length: 4 }).map((_, index) => (
                      <div
                        key={index}
                        className='bg-muted flex aspect-square w-full items-center justify-center rounded-md'
                      >
                        <IconPlaceholder
                          lucide='ImageIcon'
                          tabler='IconPhoto'
                          hugeicons='Image02Icon'
                          phosphor='ImageIcon'
                          remixicon='RiImageLine'
                          className='text-muted-foreground size-4'
                        />
                      </div>
                    ))}
              </div>

              <p className='text-muted-foreground text-xs'>This is how your media will appear to customers.</p>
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

export default MediaOrganizationStep
