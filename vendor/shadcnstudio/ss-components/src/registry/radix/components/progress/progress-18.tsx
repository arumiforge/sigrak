'use client'

import { useState } from 'react'

import { Slider } from '@/registry/radix/ui/slider'
import { CircularProgress } from '@/registry/radix/ui/circular-progress'

const CircularProgressStrokeDemo = () => {
  const [progress, setProgress] = useState([65])

  return (
    <div className='mx-auto flex w-full max-w-md flex-col items-center gap-10 py-10 xl:px-4'>
      <div className='flex w-full flex-wrap items-center justify-center gap-6 text-center xl:gap-8'>
        {/* Standard - Balanced */}
        <div className='flex flex-col items-center gap-2'>
          <CircularProgress
            size={100}
            strokeWidth={8}
            value={progress[0]}
            showLabel
            progressClassName='stroke-primary'
            labelClassName='text-xl font-medium text-primary'
            progressBgClassName='stroke-primary/10'
          />
          <span className='text-muted-foreground text-xs font-medium uppercase'>Standard</span>
        </div>

        {/* Inset - Thick Base, Thin Progress */}
        <div className='flex flex-col items-center gap-2'>
          <CircularProgress
            size={100}
            circleStrokeWidth={10}
            progressStrokeWidth={6}
            value={progress[0]}
            showLabel
            progressClassName='stroke-primary transition-all duration-300 ease-in-out'
            labelClassName='text-xl font-medium text-primary'
            progressBgClassName='stroke-primary/10'
          />
          <span className='text-muted-foreground text-xs font-medium uppercase'>Inset</span>
        </div>

        {/* Emphasis - Thin Base, Thick Progress */}
        <div className='flex flex-col items-center gap-2'>
          <CircularProgress
            size={100}
            circleStrokeWidth={6}
            progressStrokeWidth={10}
            value={progress[0]}
            showLabel
            progressClassName='stroke-primary transition-all duration-300 ease-in-out'
            labelClassName='text-xl font-medium text-primary'
            progressBgClassName='stroke-primary/10'
          />
          <span className='text-muted-foreground text-xs font-medium uppercase'>Emphasis</span>
        </div>
      </div>

      <div className='w-full max-w-60 space-y-4'>
        <Slider defaultValue={progress} max={100} onValueChange={setProgress} step={1} className='cursor-pointer' />
        <p className='text-muted-foreground text-center text-xs font-medium uppercase'>Comparing stroke weights</p>
      </div>
    </div>
  )
}

export default CircularProgressStrokeDemo
