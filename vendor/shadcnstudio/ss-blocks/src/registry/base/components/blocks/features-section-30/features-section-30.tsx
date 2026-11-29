'use client'

import { useEffect, useState } from 'react'

import { motion } from 'motion/react'

import UserActivityCard from '@/components/shadcn-studio/blocks/features-section-30/chart-user-activity'
import EmailCampaignCard from '@/components/shadcn-studio/blocks/features-section-30/chart-email-campaign'
import ChartProductGrowthMetrics from '@/components/shadcn-studio/blocks/features-section-30/chart-product-growth'

import { Badge } from '@/components/ui/badge'

type StackCard = {
  id: string
  component: React.ReactNode
}

const Features = () => {
  const [isHovered, setIsHovered] = useState(false)

  const [cards, setCards] = useState<StackCard[]>([
    {
      id: '1',
      component: <UserActivityCard className='h-full w-full shadow-lg' />
    },
    {
      id: '2',
      component: <EmailCampaignCard className='h-full w-full shadow-lg' />
    },
    {
      id: '3',
      component: <ChartProductGrowthMetrics className='h-full w-full gap-8 shadow-lg' />
    }
  ])

  useEffect(() => {
    if (isHovered) return

    const interval = setInterval(() => {
      setCards(prevCards => {
        const newArray = [...prevCards]

        newArray.push(newArray.shift()!)

        return newArray
      })
    }, 2500)

    return () => clearInterval(interval)
  }, [isHovered])

  return (
    <section className='min-h-screen px-4 py-24'>
      <div className='mx-auto mb-12 flex max-w-3xl flex-col items-center gap-4 px-4 text-center'>
        <Badge variant='outline'>Analytics</Badge>
        <h2 className='text-4xl font-semibold'>Everything you need to measure success</h2>
      </div>

      <div
        className='relative mx-auto min-h-100 w-full px-4 md:max-w-lg lg:max-w-3xl xl:min-h-138 xl:max-w-5xl'
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {cards.map((card, index) => (
          <motion.div
            key={card.id}
            className='absolute left-0 h-full w-full origin-bottom'
            animate={{
              top: isHovered ? index * 100 : index * 14,
              scale: isHovered ? 1 : 1 - index * 0.03,
              rotate: isHovered ? (index === 0 ? 2 : index % 2 === 0 ? index * 1.5 : -(index * 1.5)) : 0,
              zIndex: cards.length - index
            }}
            transition={{
              type: 'spring',
              stiffness: 250,
              damping: 25,
              delay: isHovered ? index * 0.05 : index * 0.05
            }}
          >
            {card.component}
          </motion.div>
        ))}
      </div>
    </section>
  )
}

export default Features
