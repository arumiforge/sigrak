'use client'

import { useState } from 'react'

import { Slider } from '@/registry/radix/ui/slider'
import { CircularProgress } from '@/registry/radix/ui/circular-progress'

const CircularProgressShapeDemo = () => {
  const [progress, setProgress] = useState([65])

  return (
    <div className='mx-auto flex w-full max-w-sm flex-col items-center gap-6 py-10 xl:px-4'>
      <div className='flex w-full flex-wrap items-center justify-center gap-6 text-center xl:gap-12'>
        {/* Download - Round */}
        <div className='flex flex-col items-center gap-2'>
          <CircularProgress
            size={110}
            strokeWidth={8}
            value={progress[0]}
            showLabel
            progressClassName='stroke-primary transition-all duration-300 ease-in-out'
            labelClassName='text-xl font-medium'
            progressBgClassName='stroke-primary/10'
          />
          <span className='text-muted-foreground text-xs font-medium uppercase'>Download</span>
        </div>

        {/* Upload - Square */}
        <div className='flex flex-col items-center gap-2'>
          <CircularProgress
            size={110}
            strokeWidth={8}
            shape='square'
            value={progress[0]}
            showLabel
            progressClassName='stroke-primary transition-all duration-300 ease-in-out'
            labelClassName='text-xl font-medium'
            progressBgClassName='stroke-primary/10'
          />
          <span className='text-muted-foreground text-xs font-medium uppercase'>Upload</span>
        </div>
      </div>

      <div className='w-full max-w-60 space-y-4 text-center'>
        <Slider defaultValue={progress} max={100} onValueChange={setProgress} step={1} className='cursor-pointer' />
        <p className='text-muted-foreground text-xs font-medium uppercase'>Optimizing network speed</p>
      </div>
    </div>
  )
}

export default CircularProgressShapeDemo
