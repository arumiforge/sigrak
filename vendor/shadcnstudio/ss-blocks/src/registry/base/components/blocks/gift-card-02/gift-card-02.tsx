'use client'

import { useState, useEffect } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { formatBytes, useFileUpload } from '@/hooks/use-file-upload'

const GiftCard = () => {
  const [selectedAmount, setSelectedAmount] = useState('50')
  const [currency, setCurrency] = useState<string | null>('USD')
  const [selectedDesign, setSelectedDesign] = useState('1')
  const [categories, setCategories] = useState(['Food Beverages', 'Shopping'])
  const [customAmount, setCustomAmount] = useState('')
  const [giftCoverType, setGiftCoverType] = useState('standard')
  const [message, setMessage] = useState('')
  const [name, setName] = useState('')
  const [showAllDesigns, setShowAllDesigns] = useState(false)
  const [uploadedImagePreview, setUploadedImagePreview] = useState<string | null>(null)

  const maxSizeMB = 5
  const maxSize = maxSizeMB * 1024 * 1024
  const maxFiles = 6

  const [
    { files, isDragging, errors },
    { handleDragEnter, handleDragLeave, handleDragOver, handleDrop, openFileDialog, removeFile, getInputProps }
  ] = useFileUpload({
    maxSize,
    multiple: true,
    maxFiles
  })

  const currencySymbols = {
    USD: '$',
    EUR: '€',
    GBP: '£'
  }

  const giftCardDesigns = [
    {
      id: '1',
      url: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/gift-card/image-05.png',
      alt: 'Gift Card Design 1',
      categories: ['Food Beverages', 'Shopping']
    },
    {
      id: '2',
      url: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/gift-card/image-04.png',
      alt: 'Gift Card Design 2',
      categories: ['Entertainment', 'Gaming']
    },
    {
      id: '3',
      url: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/gift-card/image-03.png',
      alt: 'Gift Card Design 3',
      categories: ['Fashion', 'Retail']
    },
    {
      id: '4',
      url: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/gift-card/image-02.png',
      alt: 'Gift Card Design 4',
      categories: ['Technology', 'Electronics']
    },
    {
      id: '5',
      url: 'https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/gift-card/image-01.png',
      alt: 'Gift Card Design 5',
      categories: ['Travel', 'Lifestyle']
    }
  ]

  const selectedDesignData = giftCardDesigns.find(d => d.id === selectedDesign)

  // Create preview URL for uploaded image
  useEffect(() => {
    if (giftCoverType === 'upload' && files.length > 0) {
      const file = files[0].file

      if (file instanceof File) {
        const objectUrl = URL.createObjectURL(file)

        setUploadedImagePreview(objectUrl)

        // Cleanup
        return () => {
          URL.revokeObjectURL(objectUrl)
          setUploadedImagePreview(null)
        }
      }
    } else {
      setUploadedImagePreview(null)
    }
  }, [files, giftCoverType])

  const handleDesignSelect = (designId: string) => {
    setSelectedDesign(designId)
    const design = giftCardDesigns.find(d => d.id === designId)

    if (design) {
      setCategories(design.categories)
    }
  }

  const removeCategory = (categoryToRemove: string) => {
    setCategories(categories.filter(cat => cat !== categoryToRemove))
  }

  const getDisplayPrice = () => {
    if (selectedAmount === 'custom') {
      return customAmount
        ? `${currencySymbols[currency as keyof typeof currencySymbols]} ${customAmount}`
        : `${currencySymbols[currency as keyof typeof currencySymbols]} 00.00`
    }

    return `${currencySymbols[currency as keyof typeof currencySymbols]} ${selectedAmount}.00`
  }

  return (
    <Card className='w-full max-w-228.75'>
      <CardContent>
        {/* Header */}
        <div className='mb-6 flex items-start justify-between gap-4 max-sm:flex-col'>
          <div className='space-y-2'>
            <h2 className='text-2xl font-semibold'>Create a Digital Gift Card with Ease</h2>
            <p className='text-muted-foreground text-base'>
              Our digital gift cards offer a flexible and convenient gifting solution for any occasion. Customize the
              design, choose the desired value, and deliver a professional yet personal gift that suits both personal
              and corporate needs.
            </p>
          </div>
          <Button
            variant='secondary'
            className='bg-green-100 text-sm whitespace-nowrap text-green-700 hover:bg-green-200'
          >
            Check Balance
          </Button>
        </div>

        <form className='space-y-8' onSubmit={e => e.preventDefault()}>
          {/* Two Column Layout */}
          <div className='grid grid-cols-1 gap-6 md:grid-cols-[280px_1fr]'>
            {/* Left Column - Gift Cover Preview */}
            <div>
              <div className='overflow-hidden rounded-md border max-md:max-h-92 max-md:max-w-100'>
                <div className='flex aspect-4/3 flex-col items-center justify-center overflow-hidden object-cover'>
                  {uploadedImagePreview ? (
                    <img
                      src={uploadedImagePreview}
                      alt='Uploaded Gift Card Design'
                      className='object-cover sm:h-full sm:w-full'
                    />
                  ) : selectedDesignData && categories.length > 0 ? (
                    <img
                      src={selectedDesignData.url}
                      alt={selectedDesignData.alt}
                      className='object-cover sm:h-full sm:w-full'
                    />
                  ) : (
                    <>
                      <IconPlaceholder
                        lucide='ImageIcon'
                        tabler='IconPhoto'
                        hugeicons='Image02Icon'
                        phosphor='ImageIcon'
                        remixicon='RiImageLine'
                        className='text-muted-foreground mb-2 size-11.5'
                      />
                      <p className='text-muted-foreground text-xl font-medium'>Add your Gift Cover</p>
                    </>
                  )}
                </div>
                <div className='space-y-1 px-6 py-2'>
                  <div className='flex items-center justify-between gap-2'>
                    <Label className='text-base font-semibold'>{name || 'Full Name'}</Label>
                    <span className='text-base font-semibold'>{getDisplayPrice()}</span>
                  </div>
                  <p className='text-muted-foreground line-clamp-2 min-h-5 text-xs text-ellipsis'>
                    {message || 'Your message will appear here...'}
                  </p>
                </div>
              </div>
            </div>
            {/* Right Column - Gift Card Design Selection */}
            <div className='space-y-6'>
              <div>
                <h3 className='mb-4 text-xl font-semibold'>Select your Gift card design</h3>
                <div className='mb-4 flex flex-wrap items-center gap-3'>
                  <Button
                    type='button'
                    variant={giftCoverType === 'standard' ? 'default' : 'secondary'}
                    onClick={() => setGiftCoverType('standard')}
                    className='h-6 rounded-md px-2! text-xs'
                  >
                    Standard Gift Cover
                  </Button>
                  <Button
                    type='button'
                    variant={giftCoverType === 'upload' ? 'default' : 'secondary'}
                    onClick={() => setGiftCoverType('upload')}
                    className='h-6 rounded-md px-2! text-xs'
                  >
                    Upload from Gallery
                  </Button>
                </div>

                {giftCoverType === 'standard' && (
                  <div className='space-y-4'>
                    {/* Category Selection */}
                    <div>
                      <Label className='mb-1.5 block text-sm font-semibold'>Select Category</Label>
                      <div className='flex flex-wrap gap-1'>
                        {categories.map(category => (
                          <Badge
                            key={category}
                            variant='outline'
                            className='text-foreground flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium'
                          >
                            {category}
                            <button
                              type='button'
                              onClick={() => removeCategory(category)}
                              className='hover:bg-muted-foreground/20 rounded-full p-px'
                            >
                              <IconPlaceholder
                                lucide='XIcon'
                                tabler='IconX'
                                hugeicons='Cancel01Icon'
                                phosphor='XIcon'
                                remixicon='RiCloseLine'
                                className='size-3'
                              />
                            </button>
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {/* Gift Card Designs */}
                    <div className='flex items-center gap-3 max-lg:flex-wrap'>
                      {(showAllDesigns ? giftCardDesigns : giftCardDesigns.slice(0, 4)).map(design => (
                        <button
                          key={design.id}
                          type='button'
                          onClick={() => handleDesignSelect(design.id)}
                          className={`shrink-0 overflow-hidden rounded-md transition-all ${
                            selectedDesign === design.id ? 'outline-primary/15 outline-4' : 'outline-0'
                          }`}
                        >
                          <img src={design.url} alt={design.alt} className='h-15 w-15 object-cover' />
                        </button>
                      ))}
                      <Button
                        type='button'
                        variant='link'
                        onClick={() => setShowAllDesigns(!showAllDesigns)}
                        className='text-primary border-border h-15 w-15 shrink-0 border px-2 py-4 text-xs font-medium whitespace-pre-wrap hover:no-underline'
                      >
                        {showAllDesigns ? 'See less' : 'See more'}
                      </Button>
                    </div>
                  </div>
                )}

                {giftCoverType === 'upload' && (
                  <>
                    <div
                      role='button'
                      onDragEnter={handleDragEnter}
                      onDragLeave={handleDragLeave}
                      onDragOver={handleDragOver}
                      onDrop={handleDrop}
                      data-dragging={isDragging || undefined}
                      data-files={files.length > 0 || undefined}
                      className='bg-muted data-[dragging=true]:bg-accent/50 has-[input:focus]:ring-ring/50 flex min-h-18 max-w-sm flex-col justify-center gap-4 overflow-hidden rounded-xl p-4 has-[input:focus]:ring-[3px]'
                    >
                      <input {...getInputProps()} className='sr-only' aria-label='Upload file' />
                      <Button
                        className='bg-primary/10 text-primary hover:bg-primary/20'
                        size='lg'
                        onClick={openFileDialog}
                      >
                        Select Files
                        <IconPlaceholder
                          lucide='UploadIcon'
                          tabler='IconUpload'
                          hugeicons='Upload01Icon'
                          phosphor='UploadSimpleIcon'
                          remixicon='RiUpload2Line'
                        />
                      </Button>
                      {files.length > 0 && (
                        <div className='flex w-full flex-col gap-4'>
                          <Separator />
                          {files.map(file => {
                            return (
                              <div
                                key={file.id}
                                className='flex items-center justify-between gap-2 transition-opacity duration-300'
                              >
                                <div className='flex flex-wrap items-center gap-2'>
                                  <IconPlaceholder
                                    lucide='CircleCheckIcon'
                                    tabler='IconCircleCheck'
                                    hugeicons='CheckmarkCircle02Icon'
                                    phosphor='CheckCircleIcon'
                                    remixicon='RiCheckboxCircleLine'
                                    className='size-4 shrink-0'
                                  />
                                  <p className='max-w-50 truncate text-sm font-semibold max-sm:max-w-35'>
                                    {file.file instanceof File ? file.file.name : file.file.name}
                                  </p>
                                  <Badge className='bg-primary/10 focus-visible:ring-primary/20 text-primary border-none focus-visible:outline-none'>
                                    {formatBytes(file.file instanceof File ? file.file.size : file.file.size)}
                                  </Badge>
                                </div>
                                <Button
                                  onClick={() => removeFile(file.id)}
                                  variant='ghost'
                                  aria-label='remove file'
                                  className='size-6'
                                >
                                  <IconPlaceholder
                                    lucide='Trash2Icon'
                                    tabler='IconTrash'
                                    hugeicons='Delete02Icon'
                                    phosphor='TrashIcon'
                                    remixicon='RiDeleteBinLine'
                                    className='text-muted-foreground size-5'
                                  />
                                </Button>
                              </div>
                            )
                          })}
                        </div>
                      )}
                    </div>
                    {errors.length > 0 && (
                      <div className='text-destructive flex items-center gap-1 text-xs' role='alert'>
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
                  </>
                )}
              </div>

              {/* Choose Amount */}
              <div>
                <div className='mb-4 flex items-center gap-2'>
                  <h4 className='text-xl font-semibold'>Choose your amount</h4>
                  <Select value={currency} onValueChange={setCurrency}>
                    <SelectTrigger className='h-6! w-18 px-2 py-1 text-xs leading-4' size='sm'>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent align='start'>
                      <SelectItem value='USD'>USD</SelectItem>
                      <SelectItem value='EUR'>EUR</SelectItem>
                      <SelectItem value='GBP'>GBP</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className='flex flex-wrap gap-3'>
                  {['50', '100', '200', '300'].map(amount => (
                    <Button
                      key={amount}
                      type='button'
                      variant={selectedAmount === amount ? 'default' : 'secondary'}
                      className='h-6 rounded-md px-2! text-xs'
                      onClick={() => setSelectedAmount(amount)}
                    >
                      {currencySymbols[currency as keyof typeof currencySymbols]} {amount}
                    </Button>
                  ))}
                  <Button
                    type='button'
                    variant={selectedAmount === 'custom' ? 'default' : 'secondary'}
                    className='h-6 rounded-md px-2! text-xs'
                    onClick={() => setSelectedAmount('custom')}
                  >
                    Custom
                  </Button>
                </div>
                {selectedAmount === 'custom' && (
                  <div className='mt-3'>
                    <Input
                      type='number'
                      placeholder='Enter custom amount'
                      value={customAmount}
                      onChange={e => {
                        const value = e.target.value

                        if (value.length <= 4) {
                          setCustomAmount(value)
                        }
                      }}
                      className='h-9 max-w-78'
                    />
                  </div>
                )}
              </div>

              {/* Recipient Information */}
              <div className='mb-4'>
                <h4 className='mb-4 text-xl font-semibold'>Recipient Information</h4>
                <div className='space-y-6'>
                  <div className='grid gap-6'>
                    <div className='space-y-1.5'>
                      <Label htmlFor='fullname' className='text-base'>
                        Full Name*
                      </Label>
                      <Input
                        id='fullname'
                        placeholder='John Doe'
                        required
                        maxLength={18}
                        value={name}
                        onChange={e => setName(e.target.value)}
                      />
                    </div>
                    <div className='space-y-1.5'>
                      <Label htmlFor='email' className='text-base'>
                        Email Address*
                      </Label>
                      <Input id='email' type='email' placeholder='john@gmail.com' required />
                    </div>
                  </div>
                  <div className='space-y-1.5'>
                    <Label htmlFor='message' className='text-base'>
                      Add Message*
                    </Label>
                    <Textarea
                      id='message'
                      placeholder='Type here'
                      className='field-sizing:fixed! min-h-32 px-3.5 py-1.5'
                      value={message}
                      onChange={e => setMessage(e.target.value)}
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <Button className='w-full' type='submit' size='lg'>
                Add to cart
              </Button>
            </div>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

export default GiftCard
