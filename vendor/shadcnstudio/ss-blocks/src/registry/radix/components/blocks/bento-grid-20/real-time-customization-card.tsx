'use client'

import { useState } from 'react'

import { Card, CardContent } from '@/components/ui/card'
import { Marquee } from '@/components/ui/marquee'
import { MotionPreset } from '@/components/ui/motion-preset'
import ThemeItem, { type ThemeItemProps } from '@/components/shadcn-studio/blocks/bento-grid-20/theme-item'

const RealTimeCustomizationCard = ({ themes }: { themes: (ThemeItemProps['theme'] & { bgImg: string })[] }) => {
  const [selectedTheme, setSelectedTheme] = useState(themes[0])

  return (
    <MotionPreset
      fade
      blur
      slide={{ direction: 'down', offset: 75 }}
      transition={{ duration: 0.45 }}
      className='min-h-112.5'
    >
      <Card className='relative h-full pb-0 text-base shadow-none ring-0'>
        <CardContent className='space-y-3.5'>
          <h3 className='text-xl font-semibold'>Real-time Customization</h3>
          <p className='text-muted-foreground'>
            See your shadcn components transform instantly as you experiment with styles in real time.
          </p>
        </CardContent>

        <Marquee pauseOnHover duration={20} delay={2} gap={1.25} className='py-0'>
          {themes.map(theme => (
            <ThemeItem key={theme.name} theme={theme} onClick={() => setSelectedTheme(theme)} />
          ))}
        </Marquee>

        <div className='absolute -bottom-1.25 mx-2.5 overflow-hidden rounded-md border'>
          <img src={selectedTheme.bgImg} alt={selectedTheme.name + '-bg-img'} className='dark:hidden' />
          <img
            src={selectedTheme.bgImg.replace('light.png', 'dark.png')}
            alt={selectedTheme.name + '-bg-img'}
            className='hidden dark:block'
          />
        </div>
      </Card>
    </MotionPreset>
  )
}

export default RealTimeCustomizationCard
