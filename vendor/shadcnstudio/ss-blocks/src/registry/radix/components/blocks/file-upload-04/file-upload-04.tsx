'use client'

import { useEffect, useRef, useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'

function FileUpload() {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    if (!file) {
      const t = window.setTimeout(() => setPreview(null), 0)

      return () => clearTimeout(t)
    }

    const url = URL.createObjectURL(file)

    const t = window.setTimeout(() => setPreview(url), 0)

    return () => {
      clearTimeout(t)
      URL.revokeObjectURL(url)
    }
  }, [file])

  const onSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]

    if (!f) return

    if (!f.type.startsWith('image/')) {
      window.alert('Please select an image file')
      e.currentTarget.value = ''

      return
    }

    if (f.size > 1024 * 1024) {
      window.alert('File must be smaller than 1MB')
      e.currentTarget.value = ''

      return
    }

    setFile(f)
  }

  const openPicker = () => inputRef.current?.click()

  const remove = () => {
    setFile(null)
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <Card className='w-full max-w-lg'>
      <CardHeader>
        <CardTitle className='font-semibold'>Profile</CardTitle>
        <CardDescription>Update your profile information and upload files.</CardDescription>
      </CardHeader>
      <CardContent className='grid grid-cols-1 gap-4 lg:grid-cols-5'>
        <div className='w-full space-y-2 lg:col-span-2'>
          <div className='flex items-center justify-center gap-4'>
            <div
              role='button'
              tabIndex={0}
              aria-label='Upload your avatar'
              onClick={openPicker}
              onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  openPicker()
                }
              }}
              className='flex size-30 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-dashed hover:opacity-95'
            >
              {preview ? (
                <img src={preview} alt='avatar preview' className='h-full w-full object-cover' />
              ) : (
                <IconPlaceholder
                  lucide='ImageIcon'
                  tabler='IconPhoto'
                  hugeicons='Image02Icon'
                  phosphor='ImageIcon'
                  remixicon='RiImageLine'
                  className='size-10'
                />
              )}
            </div>
          </div>
          <p className='text-muted-foreground text-center text-xs'>Pick a photo up to 1MB.</p>
          <div className='flex items-center justify-center gap-1'>
            <input ref={inputRef} type='file' accept='image/*' className='hidden' onChange={onSelect} />
            <Button type='button' size='sm' variant='outline' onClick={openPicker} className='text-sm'>
              Upload avatar
            </Button>
            <Button
              type='button'
              size='sm'
              variant='ghost'
              onClick={remove}
              disabled={!file}
              className='text-destructive hover:bg-destructive/10 hover:text-destructive dark:hover:bg-destructive/10'
            >
              <IconPlaceholder
                lucide='TrashIcon'
                tabler='IconTrash'
                hugeicons='Delete01Icon'
                phosphor='TrashSimpleIcon'
                remixicon='RiDeleteBin7Line'
              />
            </Button>
          </div>
        </div>
        <div className='space-y-4 lg:col-span-3'>
          <div className='w-full space-y-2'>
            <Label htmlFor='name'>Name</Label>
            <Input id='name' type='text' className='max-sm:placeholder:text-sm' placeholder='Name' />
          </div>
          <div className='w-full space-y-2'>
            <Label htmlFor='email'>Email</Label>
            <Input id='email' type='email' className='max-sm:placeholder:text-sm' placeholder='Email' />
          </div>
          <div className='w-full space-y-2'>
            <Label htmlFor='password'>Password input</Label>
            <InputGroup className='shadow-none'>
              <InputGroupInput
                id='password'
                type={isVisible ? 'text' : 'password'}
                placeholder='Password'
                className='h-8 px-2.5 max-sm:placeholder:text-sm'
              />
              <InputGroupAddon align='inline-end' className='pr-1.5'>
                <Button
                  variant='ghost'
                  size='icon'
                  onClick={() => setIsVisible(prevState => !prevState)}
                  className='text-muted-foreground hover:bg-transparent'
                >
                  {isVisible ? (
                    <IconPlaceholder
                      lucide='EyeOffIcon'
                      tabler='IconEyeOff'
                      hugeicons='ViewOffSlashIcon'
                      phosphor='EyeSlashIcon'
                      remixicon='RiEyeOffLine'
                    />
                  ) : (
                    <IconPlaceholder
                      lucide='EyeIcon'
                      tabler='IconEye'
                      hugeicons='ViewIcon'
                      phosphor='EyeIcon'
                      remixicon='RiEyeLine'
                    />
                  )}
                  <span className='sr-only'>{isVisible ? 'Hide password' : 'Show password'}</span>
                </Button>
              </InputGroupAddon>
            </InputGroup>
          </div>
        </div>
      </CardContent>
      <CardContent className='flex justify-end gap-2 max-sm:justify-center'>
        <Button className='max-sm:flex-1' variant='outline'>
          Cancel
        </Button>
        <Button className='max-sm:flex-1' type='submit'>
          Upload
        </Button>
      </CardContent>
    </Card>
  )
}

export default FileUpload
