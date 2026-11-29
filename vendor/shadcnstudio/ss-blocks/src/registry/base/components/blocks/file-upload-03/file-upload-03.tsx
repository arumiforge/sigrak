'use client'

import { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

import { formatBytes, useFileUpload, type FileWithPreview } from '@/hooks/use-file-upload'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'

type UploadProgress = {
  fileId: string
  progress: number
  completed: boolean
}

// Simulates file upload with realistic progress reporting and variable timing
const simulateUpload = (totalBytes: number, onProgress: (progress: number) => void, onComplete: () => void) => {
  let timeoutId: NodeJS.Timeout
  let uploadedBytes = 0
  let lastProgressReport = 0

  const simulateChunk = () => {
    const chunkSize = Math.floor(Math.random() * 300000) + 2000

    uploadedBytes = Math.min(totalBytes, uploadedBytes + chunkSize)

    const progressPercent = Math.floor((uploadedBytes / totalBytes) * 100)

    if (progressPercent > lastProgressReport) {
      lastProgressReport = progressPercent
      onProgress(progressPercent)
    }

    if (uploadedBytes < totalBytes) {
      const delay = Math.floor(Math.random() * 450) + 50

      const extraDelay = Math.random() < 0.05 ? 500 : 0

      timeoutId = setTimeout(simulateChunk, delay + extraDelay)
    } else {
      onComplete()
    }
  }

  timeoutId = setTimeout(simulateChunk, 100)

  return () => {
    if (timeoutId) {
      clearTimeout(timeoutId)
    }
  }
}

// Returns a file icon component for non-image files, or false for image files
const getFileIcon = (file: { file: File | { type: string; name: string } }) => {
  const fileName = file.file instanceof File ? file.file.name : file.file.name
  const fileType = file.file instanceof File ? file.file.type : file.file.type
  const extension = fileName.split('.').pop()?.toLowerCase()

  const isImage = fileType?.startsWith('image/') || ['jpg', 'jpeg', 'png', 'svg'].includes(extension || '')

  return isImage ? (
    false
  ) : (
    <IconPlaceholder
      lucide='FileTextIcon'
      tabler='IconFileText'
      hugeicons='File02Icon'
      phosphor='FileTextIcon'
      remixicon='RiFileTextLine'
      className='size-5'
    />
  )
}

function FileUpload() {
  const [uploadProgress, setUploadProgress] = useState<UploadProgress[]>([])

  const handleFilesAdded = (addedFiles: FileWithPreview[]) => {
    const newProgressItems = addedFiles.map(file => ({
      fileId: file.id,
      progress: 0,
      completed: false
    }))

    setUploadProgress(prev => [...prev, ...newProgressItems])

    const cleanupFunctions: Array<() => void> = []

    addedFiles.forEach(file => {
      const fileSize = file.file instanceof File ? file.file.size : file.file.size

      const cleanup = simulateUpload(
        fileSize,

        progress => {
          setUploadProgress(prev => prev.map(item => (item.fileId === file.id ? { ...item, progress } : item)))
        },

        () => {
          setUploadProgress(prev => prev.map(item => (item.fileId === file.id ? { ...item, completed: true } : item)))
        }
      )

      cleanupFunctions.push(cleanup)
    })

    return () => {
      cleanupFunctions.forEach(cleanup => cleanup())
    }
  }

  const handleFileRemoved = (fileId: string) => {
    setUploadProgress(prev => prev.filter(item => item.fileId !== fileId))
  }

  const maxSizeMB = 5
  const maxSize = maxSizeMB * 1024 * 1024
  const maxFiles = 6

  const [
    { files, isDragging, errors },
    { handleDragEnter, handleDragLeave, handleDragOver, handleDrop, openFileDialog, removeFile, getInputProps }
  ] = useFileUpload({
    maxSize,
    multiple: true,
    maxFiles,
    onFilesAdded: handleFilesAdded
  })

  const uploadOptions = [
    {
      icon: (
        <IconPlaceholder
          lucide='MonitorSmartphoneIcon'
          tabler='IconDevices'
          hugeicons='MonitorSmartphone'
          phosphor='DevicesIcon'
          remixicon='RiDeviceLine'
          className='size-6'
        />
      ),
      label: 'My device'
    },
    {
      icon: (
        <IconPlaceholder
          lucide='LinkIcon'
          tabler='IconLink'
          hugeicons='Link01Icon'
          phosphor='LinkIcon'
          remixicon='RiLinksLine'
          className='size-6'
        />
      ),
      label: 'Link'
    },
    {
      icon: (
        <IconPlaceholder
          lucide='ApertureIcon'
          tabler='IconAperture'
          hugeicons='CameraLensIcon'
          phosphor='ApertureIcon'
          remixicon='RiCameraLensLine'
          className='size-6'
        />
      ),
      label: 'Camera'
    },
    {
      icon: (
        <IconPlaceholder
          lucide='FolderClosedIcon'
          tabler='IconFolder'
          hugeicons='Folder01Icon'
          phosphor='FolderIcon'
          remixicon='RiFolder2Line'
          className='size-6'
        />
      ),
      label: 'My Library'
    },
    {
      icon: (
        <IconPlaceholder
          lucide='HardDriveUploadIcon'
          tabler='IconUpload'
          hugeicons='HardDriveUploadIcon'
          phosphor='UploadIcon'
          remixicon='RiUploadLine'
          className='size-6'
        />
      ),
      label: 'Drive'
    }
  ]

  return (
    <Card className='w-full max-w-lg'>
      <CardHeader>
        <CardTitle className='font-semibold'>Add Your Files</CardTitle>
        <CardDescription>Bring in PDFs, images, and other documents to upload.</CardDescription>
      </CardHeader>
      <CardContent className='flex max-h-[min(650px,80vh)] flex-col sm:max-w-145 [&>[data-slot=dialog-close]>svg]:size-5'>
        <ScrollArea className='flex max-h-full flex-col overflow-hidden'>
          <div className='flex flex-col gap-4'>
            <div className='flex flex-col gap-4'>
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

              {files.length > 0 && (
                <div className='flex w-full max-w-119 flex-col gap-3'>
                  <div className='space-y-2'>
                    {files.map(file => {
                      const fileProgress = uploadProgress.find(p => p.fileId === file.id)

                      const isUploading = fileProgress && !fileProgress.completed

                      return (
                        <div
                          key={file.id}
                          data-uploading={isUploading || undefined}
                          className='bg-muted flex flex-col gap-1 rounded-lg p-3 transition-opacity duration-300'
                        >
                          <div className='flex justify-between gap-2'>
                            <div className='flex items-center gap-3 overflow-hidden in-data-[uploading=true]:opacity-50'>
                              <div className='bg-accent aspect-square shrink-0 rounded'>
                                {getFileIcon(file) || (
                                  <img
                                    src={file.preview}
                                    alt={file.file.name}
                                    className='size-10 rounded-[inherit] object-cover'
                                  />
                                )}
                              </div>
                              <div className='flex min-w-0 flex-col gap-0.5 max-sm:max-w-50'>
                                <p className='truncate font-medium'>
                                  {file.file instanceof File ? file.file.name : file.file.name}
                                </p>
                                <p className='text-muted-foreground text-sm'>
                                  {formatBytes(file.file instanceof File ? file.file.size : file.file.size)}
                                </p>
                              </div>
                            </div>
                            <Button
                              variant='ghost'
                              className='size-6 hover:bg-transparent'
                              onClick={() => {
                                handleFileRemoved(file.id)
                                removeFile(file.id)
                              }}
                              aria-label='Remove file'
                            >
                              <IconPlaceholder
                                lucide='XIcon'
                                tabler='IconX'
                                hugeicons='Cancel01Icon'
                                phosphor='XIcon'
                                remixicon='RiCloseLine'
                                aria-hidden='true'
                              />
                            </Button>
                          </div>

                          {fileProgress &&
                            (() => {
                              const progress = fileProgress.progress || 0
                              const completed = fileProgress.completed || false

                              if (completed) return null

                              return (
                                <div className='mt-1 flex flex-col gap-2'>
                                  <span className='text-muted-foreground self-end text-sm'>{progress}%</span>
                                  <div className='bg-primary/10 h-2 w-full overflow-hidden rounded-full'>
                                    <div
                                      className='bg-primary h-full transition-all duration-300 ease-out'
                                      style={{ width: `${progress}%` }}
                                    />
                                  </div>
                                </div>
                              )
                            })()}
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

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
            </div>
          </div>
        </ScrollArea>
      </CardContent>
      <CardContent className='flex items-center gap-4'>
        <Separator className='flex-1' />
        <span>or</span>
        <Separator className='flex-1' />
      </CardContent>
      <CardContent>
        <div className='flex flex-wrap items-center justify-center gap-4 md:gap-6'>
          {uploadOptions.map(({ icon, label }) => (
            <div key={label} className='flex flex-col items-center gap-1'>
              <Button
                variant='outline'
                className='bg-secondary/50 hover:bg-primary hover:text-primary-foreground flex size-11 transform items-center justify-center rounded-md p-1 transition-colors duration-300 dark:hover:bg-transparent dark:hover:text-white *:[svg]:shrink-0'
              >
                {icon}
              </Button>
              <p className='text-muted-foreground text-sm max-sm:hidden'>{label}</p>
            </div>
          ))}
        </div>
      </CardContent>
      <CardContent className='flex justify-end gap-2 max-sm:justify-center'>
        <Button className='max-sm:flex-1' variant='outline'>
          Cancel
        </Button>
        <Button className='max-sm:flex-1' type='submit'>
          Import
        </Button>
      </CardContent>
    </Card>
  )
}

export default FileUpload
