'use client'

import { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import {
  TimelineHorizontal,
  TimelineItemHorizontal,
  TimelineDotHorizontal,
  TimelineLineHorizontal,
  TimelineHeadingHorizontal
} from '@/components/ui/timeline-horizontal'

import { MotionPreset } from '@/components/ui/motion-preset'
import { Badge } from '@/components/ui/badge'

import { CraftButton, CraftButtonLabel, CraftButtonIcon } from '@/components/ui/craft-button'

interface TimelineItem {
  title: string
  date: string
  employmentType: string
  period: string
  skills: string[]
  responsibilities: string[]
}

interface ProcessProps {
  data: TimelineItem[]
}

const Process = ({ data }: ProcessProps) => {
  const [activeIndex, setActiveIndex] = useState(0)

  return (
    <section className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        {/* Header */}
        <div className='mb-12 space-y-4 text-center sm:mb-16 lg:mb-24'>
          <h2 className='text-2xl font-semibold md:text-3xl lg:text-4xl'>My Growth as a UI/UX Designer</h2>

          <p className='text-muted-foreground mx-auto max-w-4xl text-xl'>
            Each stage of my journey has deepened my skills in design systems, usability, and product thinking enabling
            me to create polished, thoughtful experiences for users.
          </p>
        </div>

        {/* Horizontal Timeline */}
        <div className='mx-auto flex max-w-247.5 flex-col items-center'>
          <TimelineHorizontal
            className='w-full justify-center max-xl:max-w-9/10 max-sm:flex-row'
            defaultActiveIndex={0}
            animated={true}
            autoPlay={true}
            itemDurations={data.map(() => 5000)}
            onActiveIndexChange={setActiveIndex}
          >
            {data.map((item, index) => (
              <TimelineItemHorizontal
                key={index}
                headingPosition='top'
                className={`items-start max-sm:gap-4 md:max-xl:flex-1 ${index !== data.length - 1 ? 'xl:w-60' : ''}`}
              >
                <div className='mb-3 flex flex-col max-md:hidden'>
                  <TimelineHeadingHorizontal variant='primary' className='lg:text-lg'>
                    {item.title}
                  </TimelineHeadingHorizontal>
                  <p className='text-muted-foreground'>{item.date}</p>
                </div>
                <div className='relative flex w-full items-center'>
                  <TimelineDotHorizontal
                    status='custom'
                    className='group data-[active=true]:bg-primary/10 [&:not([data-active=true])]:bg-muted size-4.5 rounded-full'
                  >
                    <span className='bg-muted-foreground group-data-[active=true]:bg-primary size-3 rounded-full'></span>
                  </TimelineDotHorizontal>
                  {index < data.length - 1 && (
                    <TimelineLineHorizontal className='h-0.5 w-full max-md:w-40 max-sm:w-20' />
                  )}
                </div>
              </TimelineItemHorizontal>
            ))}
          </TimelineHorizontal>

          {/* Card and its content */}
          <div className='bg-muted mt-6 flex flex-col items-start gap-4 rounded-[24px] p-2.5 md:mt-8.5 lg:mt-11.5'>
            <div className='flex flex-col items-start pl-4'>
              <MotionPreset
                key={`title-${activeIndex}`}
                fade
                blur
                slide={{ direction: 'down', offset: 30 }}
                transition={{ duration: 0.5 }}
              >
                <h3 className='text-foreground text-2xl font-semibold'>{data[activeIndex].title}</h3>
              </MotionPreset>
              <MotionPreset
                key={`employment-${activeIndex}`}
                fade
                blur
                slide={{ direction: 'down', offset: 30 }}
                transition={{ duration: 0.5 }}
                delay={0.2}
                className='flex items-center gap-3'
              >
                <p>{data[activeIndex].employmentType}</p>
                <p className='text-foreground'>|</p>
                <p>{data[activeIndex].period}</p>
              </MotionPreset>
            </div>
            <div className='bg-background max-w-242.5 space-y-5 rounded-[16px] p-5'>
              <MotionPreset
                key={`skills-${activeIndex}`}
                fade
                blur
                slide={{ direction: 'down', offset: 30 }}
                transition={{ duration: 0.5 }}
                delay={0.4}
              >
                <div className='flex flex-wrap items-center gap-3'>
                  {data[activeIndex].skills.map((skill, index) => (
                    <Badge variant='outline' key={index} className='h-6 px-3 py-1'>
                      {skill}
                    </Badge>
                  ))}
                </div>
              </MotionPreset>
              <MotionPreset
                key={`responsibilities-${activeIndex}`}
                fade
                blur
                slide={{ direction: 'down', offset: 30 }}
                transition={{ duration: 0.5 }}
                delay={0.6}
              >
                <div className='ml-2 flex flex-col items-start gap-3'>
                  {data[activeIndex].responsibilities.map((responsibility, index) => (
                    <MotionPreset
                      key={`responsibility-${activeIndex}-${index}`}
                      fade
                      blur
                      slide={{ direction: 'down', offset: 30 }}
                      transition={{ duration: 0.3 }}
                      delay={0.6 + index * 0.2}
                    >
                      <div className='flex items-start gap-2 py-1'>
                        <div className='bg-primary mt-2 size-1.5 shrink-0 rounded-full'></div>
                        <span className='text-card-foreground text-base'>{responsibility}</span>
                      </div>
                    </MotionPreset>
                  ))}
                </div>
              </MotionPreset>
              <MotionPreset
                key={`button-${activeIndex}`}
                className='mt-7'
                fade
                blur
                slide={{ direction: 'down', offset: 30 }}
                transition={{ duration: 0.5 }}
                delay={0.8}
              >
                <CraftButton>
                  <CraftButtonLabel>View My Portfolio</CraftButtonLabel>
                  <CraftButtonIcon>
                    <IconPlaceholder
                      lucide='ArrowUpRightIcon'
                      tabler='IconArrowUpRight'
                      hugeicons='ArrowUpRight01Icon'
                      phosphor='ArrowUpRightIcon'
                      remixicon='RiArrowRightUpLine'
                      className='size-3 stroke-2 transition-transform duration-500 group-hover/button:rotate-45'
                    />
                  </CraftButtonIcon>
                </CraftButton>
              </MotionPreset>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Process
