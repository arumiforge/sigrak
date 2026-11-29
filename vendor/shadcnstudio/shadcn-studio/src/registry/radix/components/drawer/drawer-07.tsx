'use client'

import * as React from 'react'

import { Drawer as DrawerPrimitive } from 'vaul'

import { Button } from '@/registry/radix/ui/button'
import {
  Drawer,
  DrawerClose,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerOverlay,
  DrawerPortal,
  DrawerTitle,
  DrawerTrigger
} from '@/registry/radix/ui/drawer'
import { cn } from '@/registry/radix/lib/utils'

interface CustomDrawerContentProps extends React.ComponentProps<typeof DrawerPrimitive.Content> {
  overlayClassName?: string
}

function CustomDrawerContent({ children, overlayClassName, className, ...props }: CustomDrawerContentProps) {
  return (
    <DrawerPortal>
      <DrawerOverlay className={overlayClassName} />
      <DrawerPrimitive.Content
        data-slot='drawer-content'
        className={cn(
          'bg-background fixed z-50 flex h-auto flex-col text-sm',
          'data-[vaul-drawer-direction=right]:inset-y-0 data-[vaul-drawer-direction=right]:right-0 data-[vaul-drawer-direction=right]:w-3/4 data-[vaul-drawer-direction=right]:rounded-l-xl data-[vaul-drawer-direction=right]:border-l data-[vaul-drawer-direction=right]:sm:max-w-sm',
          className
        )}
        {...props}
      >
        <div className='cn-drawer-handle mx-auto hidden shrink-0 group-data-[vaul-drawer-direction=bottom]/drawer-content:block' />
        {children}
      </DrawerPrimitive.Content>
    </DrawerPortal>
  )
}

const DrawerCustomOverlay = () => {
  return (
    <Drawer direction='right'>
      <DrawerTrigger asChild>
        <Button variant='outline'>Custom Overlay</Button>
      </DrawerTrigger>
      <CustomDrawerContent overlayClassName='bg-indigo-600/20 dark:bg-indigo-400/20'>
        <DrawerHeader>
          <DrawerTitle>Drawer Title</DrawerTitle>
          <DrawerDescription>Drawer Description</DrawerDescription>
        </DrawerHeader>
        <p className='px-4'>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Impedit ducimus nulla, rem inventore sapiente
          accusantium.
        </p>
        <DrawerFooter>
          <DrawerClose asChild>
            <Button variant='outline'>Close</Button>
          </DrawerClose>
        </DrawerFooter>
      </CustomDrawerContent>
    </Drawer>
  )
}

export default DrawerCustomOverlay
