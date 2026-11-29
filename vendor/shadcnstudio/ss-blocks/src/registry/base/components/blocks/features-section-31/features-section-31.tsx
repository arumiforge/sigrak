'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

import { SocialGlobe } from '@/components/shadcn-studio/blocks/features-section-31/social-glob'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

// Types

interface FeatureCard {
  icon: React.ReactNode
  title: string
  description: string
}

interface Stat {
  value: string
  label: string
}

// Data

const featureCards: FeatureCard[] = [
  {
    icon: (
      <IconPlaceholder
        lucide='SparklesIcon'
        tabler='IconSparkles'
        hugeicons='SparklesIcon'
        phosphor='SparkleIcon'
        remixicon='RiSparklingLine'
        className='size-5 text-blue-400'
      />
    ),
    title: 'AI-Powered',
    description: 'Intelligent automation to optimize performance and reduce costs.'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='ShieldIcon'
        tabler='IconShield'
        hugeicons='Shield01Icon'
        phosphor='ShieldIcon'
        remixicon='RiShieldLine'
        className='size-5 text-blue-400'
      />
    ),
    title: 'Data Protection',
    description: 'Your data is protected with advanced security and compliance.'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='LayersIcon'
        tabler='IconLayersIntersect'
        hugeicons='Layers01Icon'
        phosphor='StackIcon'
        remixicon='RiLayersLine'
        className='size-5 text-blue-400'
      />
    ),
    title: 'Edge Computing',
    description: 'Process data closer to your users with our global edge network.'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='HeadphonesIcon'
        tabler='IconHeadphones'
        hugeicons='HeadphonesIcon'
        phosphor='HeadphonesIcon'
        remixicon='RiHeadphoneLine'
        className='size-5 text-blue-400'
      />
    ),
    title: '24/7 Support',
    description: 'Round-the-clock support from our global team of experts.'
  }
]

const states: Stat[] = [
  { value: '150+', label: 'Locations' },
  { value: '99.99%', label: 'Uptime' }
]

// Small Feature Card

function SmallFeatureCard({ icon, title, description }: FeatureCard) {
  return (
    <Card className='group flex-1 border-white/6 bg-white/3 backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-500/30 hover:bg-blue-950/20'>
      <CardContent className='flex h-full gap-4'>
        {/* Icon */}
        <div className='flex size-10 shrink-0 items-center justify-center rounded-lg border border-white/8 bg-blue-950/40 transition-colors duration-300 group-hover:border-blue-500/25 group-hover:bg-blue-900/40'>
          {icon}
        </div>

        {/* Text */}
        <div className='min-w-0 flex-1'>
          <p className='text-base font-semibold text-white/90'>{title}</p>
          <p className='mt-1 text-sm leading-relaxed text-white/40'>{description}</p>
        </div>

        {/* Arrow */}
        <IconPlaceholder
          lucide='ArrowRightIcon'
          tabler='IconArrowRight'
          hugeicons='ArrowRight01Icon'
          phosphor='ArrowRightIcon'
          remixicon='RiArrowRightLine'
          className='size-4 shrink-0 text-white transition-all duration-300 group-hover:translate-x-1 group-hover:text-blue-400'
        />
      </CardContent>
    </Card>
  )
}

// Stat Item

function StatItem({ value, label }: Stat) {
  return (
    <div className='flex flex-col gap-1'>
      <span className='text-2xl font-bold tracking-tight text-white'>{value}</span>
      <span className='text-xs font-medium tracking-wider text-white/40 uppercase'>{label}</span>
    </div>
  )
}

// Main Component

const Features = () => {
  return (
    <section className='flex min-h-screen w-full items-center justify-center bg-[#020817] px-4 py-16 sm:px-6 lg:px-8'>
      <div className='mx-auto max-w-7xl'>
        <div className='grid grid-cols-1 max-lg:gap-y-6 lg:grid-cols-3 lg:items-stretch lg:gap-6'>
          {/* LEFT LARGE CARD */}

          <Card className='relative col-span-2 overflow-hidden border-white/7 bg-linear-to-br from-[#0d1829] via-[#080f1d] to-[#020817] shadow-[0_0_0_1px_rgba(255,255,255,0.04),0_24px_64px_rgba(0,0,0,0.6)] transition-all duration-500 hover:shadow-[0_0_0_1px_rgba(59,130,246,0.12),0_32px_80px_rgba(0,0,0,0.7)]'>
            <CardContent className='relative flex h-full flex-col'>
              {/* ── Ambient glows (decorative, no pointer events) ─── */}
              <div
                aria-hidden
                className='pointer-events-none absolute -top-24 -left-24 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(37,99,235,0.55)_0%,transparent_70%)] opacity-20'
              />
              <div
                aria-hidden
                className='pointer-events-none absolute right-0 bottom-0 h-96 w-96 bg-[radial-gradient(circle_at_center,rgba(29,78,216,0.45)_0%,transparent_70%)] opacity-30'
              />

              <div className='relative flex max-w-xl flex-col gap-4 p-7 max-lg:items-center'>
                <h2 className='text-2xl font-bold tracking-tight text-white md:text-3xl lg:text-4xl'>Global Reach</h2>
                <p className='mt-3 max-w-xs text-lg leading-relaxed text-white/45 max-lg:text-center'>
                  Our infrastructure spans across continents to deliver unmatched performance and reliability.
                </p>
                <Button
                  variant='ghost'
                  size='lg'
                  className='self-start rounded-lg border border-blue-500/30 bg-blue-600/20 px-4 text-sm font-medium text-blue-300 backdrop-blur-sm transition-all duration-200 hover:border-blue-400/50 hover:bg-blue-600/35 hover:text-blue-200 hover:shadow-[0_0_16px_rgba(59,130,246,0.2)] max-lg:self-center'
                >
                  Explore coverage
                </Button>
              </div>
              <div className='mt-auto flex gap-10 px-7 py-5 max-lg:justify-center'>
                {states.map(state => {
                  return <StatItem key={state.label} {...state} />
                })}
              </div>
              <div className='absolute -right-[20%] h-full w-full max-lg:hidden lg:top-[22%] xl:top-[2%]'>
                <SocialGlobe />
              </div>
            </CardContent>
          </Card>

          {/* RIGHT FEATURE STACK */}

          <div className='flex h-full flex-col gap-6'>
            {featureCards.map(card => (
              <a href='#' key={card.title}>
                <SmallFeatureCard {...card} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default Features
