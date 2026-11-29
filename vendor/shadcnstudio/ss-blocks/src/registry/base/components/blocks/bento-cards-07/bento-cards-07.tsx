'use client'

import type { ReactNode } from 'react'

import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import {
  PipelineArrow,
  PipelineConnection,
  usePipelineReached
} from '@/components/shadcn-studio/illustrations/beam-illustrations/pipeline-connection'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { cn } from '@/lib/utils'

const GoogleCloudLogo = () => (
  <svg viewBox='0 0 256 206' xmlns='http://www.w3.org/2000/svg' className='size-6 sm:size-7'>
    <path
      fill='#EA4335'
      d='M170.252 56.819l22.253-22.253 1.483-9.37C153.437-11.677 88.976-7.496 52.42 33.92 42.267 45.423 34.734 59.764 30.717 74.573l7.97-1.124 44.505-7.338 3.436-3.513c19.797-21.742 53.27-24.667 76.128-6.168l7.496.39z'
    />
    <path
      fill='#4285F4'
      d='M224.205 73.918a92.5 92.5 0 00-30.217-48.722L162.756 56.428c13.188 10.776 20.7 27.01 20.379 44.037v5.544c15.35 0 27.797 12.446 27.797 27.797 0 15.351-12.446 27.484-27.797 27.484h-55.671l-5.466 5.934v33.34l5.466 5.231h55.671c39.93.311 72.549-31.436 72.86-71.366.187-24.204-11.729-46.903-31.79-60.511z'
    />
    <path
      fill='#34A853'
      d='M71.87 205.796h55.593V161.29H71.87a27.3 27.3 0 01-11.466-2.498l-7.82 2.391-22.409 22.253-1.952 7.82c12.567 9.488 27.9 14.597 43.647 14.54z'
    />
    <path
      fill='#FBBC05'
      d='M71.87 61.426C31.939 61.664-.237 94.228.001 134.159c.133 22.297 10.547 43.287 28.222 56.878l32.181-32.246c-13.962-6.309-20.175-22.739-13.866-36.701 6.309-13.963 22.739-20.176 36.701-13.867 6.148 2.779 11.07 7.7 13.849 13.867l32.181-32.181C115.573 71.962 94.429 61.473 71.87 61.426z'
    />
  </svg>
)

interface EndpointNodeProps {
  label: string
  children: ReactNode
}

const EndpointNode = ({ label, children }: EndpointNodeProps) => (
  <div className='bg-card relative shrink-0 rounded-xl border p-1.5 shadow-sm sm:p-3'>
    {children}
    <span className='text-card-foreground absolute top-full left-1/2 -translate-x-1/2 pt-2 text-xs font-medium whitespace-nowrap sm:text-sm'>
      {label}
    </span>
  </div>
)

interface FilterOptionProps {
  label: string
  checkDelay: number
}

const FilterOption = ({ label, checkDelay }: FilterOptionProps) => {
  const checked = usePipelineReached(0, checkDelay)

  return (
    <div className='flex items-center gap-1 border-t px-1 py-1.5 whitespace-nowrap sm:gap-2 sm:px-3 sm:py-2'>
      <span
        className={cn(
          'flex rounded-sm border p-px transition-colors duration-200 sm:p-0.5',
          checked ? 'border-blue-600 bg-blue-600 text-white' : 'bg-background text-transparent'
        )}
      >
        <IconPlaceholder
          lucide='CheckIcon'
          tabler='IconCheck'
          hugeicons='Tick02Icon'
          phosphor='CheckIcon'
          remixicon='RiCheckLine'
          className={cn('size-2.5 transition-transform duration-200 sm:size-3', checked ? 'scale-100' : 'scale-0')}
        />
      </span>
      <span className='text-card-foreground text-[11px] font-medium sm:text-sm'>{label}</span>
    </div>
  )
}

const unitClassName = '[&>span]:text-[10px] [&>span>span]:text-[10px] sm:[&>span]:text-[11px] sm:[&>span>span]:text-xs'

const DataPipelineIllustration = () => {
  return (
    <PipelineConnection
      manual
      className='mx-auto w-full max-w-xl px-0 py-10 sm:px-4'
      connections={[
        { type: 'dash', value: 5, unit: 'GB/hr', className: unitClassName },
        { type: 'arrow', value: 2, unit: 'GB/hr', delay: 1, className: unitClassName }
      ]}
    >
      <div className='flex items-center justify-center'>
        <EndpointNode label='file'>
          <IconPlaceholder
            lucide='FileTextIcon'
            tabler='IconFileText'
            hugeicons='File02Icon'
            phosphor='FileTextIcon'
            remixicon='RiFileTextLine'
            className='text-muted-foreground size-6 sm:size-7'
          />
        </EndpointNode>

        <PipelineArrow index={0} orientation='horizontal' />

        <div className='bg-card shrink-0 rounded-xl border shadow-sm'>
          <span className='text-muted-foreground block px-2 py-1.5 text-[11px] font-medium sm:p-2 sm:text-xs'>
            FILTER
          </span>
          <FilterOption label='Drop Logs' checkDelay={0.15} />
          <FilterOption label='Dedupe Logs' checkDelay={0.45} />
        </div>

        <PipelineArrow index={1} orientation='horizontal' />

        <EndpointNode label='google'>
          <GoogleCloudLogo />
        </EndpointNode>
      </div>
    </PipelineConnection>
  )
}

export type BentoCardProps = {
  title: string
  description: string
  illustrationPosition?: 'top' | 'bottom'
  className?: string
}

const BentoCard = ({ title, description, illustrationPosition = 'top', className }: BentoCardProps) => {
  const illustrationSlot = (
    <div aria-hidden='true' className='flex min-h-0 flex-1 items-center justify-center overflow-hidden'>
      <DataPipelineIllustration />
    </div>
  )

  return (
    <Card className={cn('size-full min-h-0 overflow-hidden', className)}>
      <CardContent className='flex h-full min-h-0 flex-col gap-6'>
        {illustrationPosition === 'top' && illustrationSlot}
        <div className='flex shrink-0 flex-col gap-2'>
          <CardTitle className='text-lg font-semibold'>{title}</CardTitle>
          <CardDescription className='text-sm'>{description}</CardDescription>
        </div>
        {illustrationPosition === 'bottom' && illustrationSlot}
      </CardContent>
    </Card>
  )
}

export default BentoCard
