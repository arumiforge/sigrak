'use client'

import Link from 'next/link'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Checkbox } from '@/components/ui/checkbox'
import { Textarea } from '@/components/ui/textarea'
import { Field } from '@/components/ui/field'
import { Button } from '@/components/ui/button'

import { useFileUpload } from '@/hooks/use-file-upload'

// Initial files for demonstration purposes
const initialFiles = [
  {
    name: 'image-3.png',
    size: 1528737,
    type: 'image/png',
    url: 'https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/dashboard-dialog/image-3.png',
    id: 'image-03'
  },
  {
    name: 'image-4.png',
    size: 1528737,
    type: 'image/png',
    url: 'https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/dashboard-dialog/image-4.png',
    id: 'image-04'
  },
  {
    name: 'image-5.png',
    size: 1528737,
    type: 'image/png',
    url: 'https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/dashboard-dialog/image-5.png',
    id: 'image-05'
  },
  {
    name: 'image-6.png',
    size: 1528737,
    type: 'image/png',
    url: 'https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/dashboard-dialog/image-6.png',
    id: 'image-06'
  }
]

function FileUpload() {
  const maxSizeMB = 5
  const maxSize = maxSizeMB * 1024 * 1024
  const maxFiles = 6

  const [
    { files, isDragging, errors },
    { handleDragEnter, handleDragLeave, handleDragOver, handleDrop, openFileDialog, removeFile, getInputProps }
  ] = useFileUpload({
    accept: 'image/svg+xml,image/png,image/jpeg,image/jpg',
    maxSize,
    multiple: true,
    maxFiles,
    initialFiles
  })

  return (
    <Card className='w-full max-w-lg'>
      <CardHeader>
        <CardTitle className='font-semibold'>Add Review</CardTitle>
        <CardDescription>Share your reviews and feedback</CardDescription>
      </CardHeader>
      <CardContent className='w-full space-y-2'>
        <Label htmlFor='review-title'>Review Title</Label>
        <Input id='review-title' type='text' placeholder='Review Title' />
      </CardContent>
      <CardContent className='w-full space-y-2'>
        <Label htmlFor='review-feedback'>Review Description</Label>
        <Textarea placeholder='Type your feedback here' id='review-feedback' />
        <p className='text-muted-foreground text-xs'>
          Problems with the product or delivery?
          <Link href='#' className='text-primary underline'>
            Send a report.
          </Link>
        </p>
      </CardContent>
      <CardContent>
        <div className='space-y-2'>
          <Label htmlFor='upload-photos'>Upload Photos</Label>
          <div
            role='button'
            onClick={openFileDialog}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            data-dragging={isDragging || undefined}
            data-files={files.length > 0 || undefined}
            className='border-input has-[input:focus]:border-ring has-[input:focus]:ring-ring/50 data-[dragging=true]:bg-accent/50 flex min-h-50 flex-col items-center justify-center gap-4 overflow-hidden rounded-sm border border-dashed p-6 text-center has-[input:focus]:ring-[3px]'
          >
            <input {...getInputProps()} className='sr-only' aria-label='Upload image file' />
            <IconPlaceholder
              lucide='UploadIcon'
              tabler='IconUpload'
              hugeicons='Upload01Icon'
              phosphor='UploadSimpleIcon'
              remixicon='RiUpload2Line'
              className='size-10 stroke-1'
            />
            <p className='text-base font-medium'>Drag & Drop or Choose file to upload</p>
            <p className='text-muted-foreground text-sm'>
              Max {maxFiles} files ∙ Up to {maxSizeMB}MB
            </p>
          </div>
        </div>
        {errors.length > 0 && (
          <div className='text-destructive mt-2 flex items-center gap-1 text-xs' role='alert'>
            <IconPlaceholder
              lucide='AlertCircleIcon'
              tabler='IconExclamationCircle'
              hugeicons='CircleAlert'
              phosphor='WarningCircleIcon'
              remixicon='RiErrorWarningLine'
              className='size-3 shrink-0'
            />
            <span>{errors[0]}</span>
          </div>
        )}
      </CardContent>
      <CardContent>
        {files.length > 0 && (
          <div className='grid grid-cols-2 gap-6 sm:grid-cols-4'>
            {files.map(file => {
              return (
                <div key={file.id} className='bg-muted relative rounded-sm p-6 transition-opacity duration-300'>
                  <img src={file.preview} alt={file.file.name} className='mx-auto object-cover' />
                  <Button
                    onClick={() => removeFile(file.id)}
                    variant='secondary'
                    size='icon'
                    className='border-background focus-visible:border-background absolute -top-2 -right-2 size-6 rounded-full border-2'
                    aria-label='Remove image'
                  >
                    <IconPlaceholder
                      lucide='XIcon'
                      tabler='IconX'
                      hugeicons='Cancel01Icon'
                      phosphor='XIcon'
                      remixicon='RiCloseLine'
                      className='size-3.5'
                    />
                  </Button>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
      <CardContent className='flex items-center gap-7'>
        <span className='w-full text-sm font-medium'> Do you recommend this product?</span>
        <RadioGroup defaultValue='yes' className='flex items-center gap-7'>
          <div className='flex items-center gap-3'>
            <RadioGroupItem className='size-5 [&_svg]:size-3' value='yes' id='yes' />
            <Label htmlFor='yes'>Yes</Label>
          </div>
          <div className='flex items-center gap-3'>
            <RadioGroupItem className='size-5 [&_svg]:size-3' value='no' id='no' />
            <Label htmlFor='no'>No</Label>
          </div>
        </RadioGroup>
      </CardContent>
      <CardContent className='flex items-start gap-1.5'>
        <Field orientation='horizontal'>
          <Checkbox id='terms-checkbox' name='terms-checkbox' />
          <Label htmlFor='terms-checkbox' className='text-muted-foreground flex-wrap'>
            By publishing this review you agree with the{' '}
            <Link href='#' className='text-primary text-wrap underline'>
              terms and conditions.
            </Link>
          </Label>
        </Field>
      </CardContent>
      <CardContent className='flex justify-end gap-2 max-sm:justify-center'>
        <Button className='max-sm:flex-1' variant='outline'>
          Reset
        </Button>
        <Button className='max-sm:flex-1' type='submit'>
          Submit Review
        </Button>
      </CardContent>
    </Card>
  )
}

export default FileUpload
