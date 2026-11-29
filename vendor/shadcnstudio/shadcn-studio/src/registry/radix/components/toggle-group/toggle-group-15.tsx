'use client'

import { useState } from 'react'

import { ToggleGroup, ToggleGroupItem } from '@/registry/radix/ui/motion-toggle-group'

const ToggleGroupPackage = () => {
  const [packageManager, setPackageManager] = useState<'npm' | 'yarn' | 'pnpm'>('npm')

  return (
    <ToggleGroup
      type='single'
      defaultValue={packageManager}
      spacing={0}
      className='bg-primary/10 w-full max-w-md justify-between rounded-lg p-0.5'
    >
      <ToggleGroupItem
        value='npm'
        aria-label='Toggle npm'
        className='h-7 min-w-7 px-1'
        buttonProps={{
          className:
            'aria-[checked=true]:[&_[data-slot=active-toggle-group-item]]:bg-background [&>span]:w-full text-foreground flex-1 rounded-lg'
        }}
        onClick={() => setPackageManager('npm')}
      >
        npm
      </ToggleGroupItem>
      <ToggleGroupItem
        value='yarn'
        aria-label='Toggle yarn'
        className='h-7 min-w-7 px-1'
        buttonProps={{
          className:
            'aria-[checked=true]:[&_[data-slot=active-toggle-group-item]]:bg-background [&>span]:w-full text-foreground flex-1 rounded-lg'
        }}
        onClick={() => setPackageManager('yarn')}
      >
        yarn
      </ToggleGroupItem>
      <ToggleGroupItem
        value='pnpm'
        aria-label='Toggle pnpm'
        className='h-7 min-w-7 px-1'
        buttonProps={{
          className:
            'aria-[checked=true]:[&_[data-slot=active-toggle-group-item]]:bg-background [&>span]:w-full text-foreground flex-1 rounded-lg'
        }}
        onClick={() => setPackageManager('pnpm')}
      >
        pnpm
      </ToggleGroupItem>
    </ToggleGroup>
  )
}

export default ToggleGroupPackage
