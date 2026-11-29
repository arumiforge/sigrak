'use client'

import { useState } from 'react'

import { Slider } from '@/registry/radix/ui/slider'
import { CircularProgress } from '@/registry/radix/ui/circular-progress'

const CircularProgressDemo = () => {
  const [progress, setProgress] = useState([50])

  return (
    <div className='mx-auto flex w-full flex-col items-center xl:max-w-xs'>
      <CircularProgress
        size={120}
        showLabel
        renderLabel={v => Math.round(v)}
        strokeWidth={8}
        value={progress[0]}
        progressBgClassName='stroke-primary/10'
        progressClassName='stroke-primary'
        labelClassName='text-xl'
      />
      <Slider className='mt-6 w-[80%]' defaultValue={progress} max={100} onValueChange={setProgress} step={1} />
    </div>
  )
}

export default CircularProgressDemo
