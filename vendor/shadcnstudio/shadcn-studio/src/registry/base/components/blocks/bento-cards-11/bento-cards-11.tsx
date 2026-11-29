'use client'

import { useEffect, useState } from 'react'

import { AnimatePresence, motion } from 'motion/react'

import { Card, CardContent, CardDescription, CardTitle } from '@/registry/base/ui/card'
import { cn } from '@/registry/base/lib/utils'

import Logo from '@/assets/svg/logo'

const words = ['$ npx shadcn add @ss-illustrations', 'Installing dependencies...', '✔︎ Installed successfully!']

const ThemeInstallIllustration = () => {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex(prevIndex => (prevIndex + 1) % words.length)
    }, 2000)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className='relative z-1 flex flex-col items-center gap-6'>
      <div className='bg-background relative w-full min-w-59 overflow-hidden rounded-md border px-3 py-1 text-center'>
        <AnimatePresence mode='wait'>
          <motion.p
            key={words[index]}
            className='text-sm'
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
          >
            {words[index]}
          </motion.p>
        </AnimatePresence>
      </div>
      <Logo className='size-7' />
      <img
        src='https://cdn.shadcnstudio.com/ss-assets/landing-page/figma-plugin/feature-terminal.png?width=250&format=auto'
        alt='Terminal'
        className='w-full max-w-52'
      />
      <div className='border-primary/20 absolute top-7.5 left-1/2 -z-1 h-19 w-px border-l'>
        <motion.span
          className='to-primary absolute -left-px h-5 w-px -translate-y-full bg-linear-to-b from-transparent'
          initial={{
            top: 0,
            opacity: 1
          }}
          animate={{
            top: '120%',
            opacity: 1
          }}
          transition={{
            delay: 0.25,
            duration: 2,
            repeat: Infinity
          }}
        />
      </div>
    </div>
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
      <ThemeInstallIllustration />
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
