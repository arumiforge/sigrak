'use client'

// React Import
import { useRef } from 'react'

// Third-party Imports
import { motion, useScroll, useSpring, useTransform, type MotionValue } from 'motion/react'

// Component Import
import { Card, CardContent } from '@/components/ui/card'
import { MotionPreset } from '@/components/ui/motion-preset'

export type Testimonial = {
  id: number
  image: string
  description: string
  doctor: string
  specialist: string
}

const STACK_POSITION_CLASSES = [
  'top-24 z-[1]',
  'top-28 z-[2]',
  'top-32 z-[3]',
  'top-36 z-[4]',
  'top-40 z-[5]',
  'top-44 z-[6]',
  'top-48 z-[7]',
  'top-52 z-[8]'
]

const LAST_CARD_POSITION_CLASS = 'top-24 z-[9]'

const STACK_SPRING = { stiffness: 422, damping: 69, mass: 2.3 }

// Right cards
const TestimonialCard = ({
  testimonial,
  index,
  total,
  scrollYProgress
}: {
  testimonial: Testimonial
  index: number
  total: number
  scrollYProgress: MotionValue<number>
}) => {
  const start = index / total
  const end = (index + 1) / total

  const isLast = index === total - 1
  const rotateTarget = isLast ? 0 : index % 2 === 0 ? -3 : 3

  const stackInputRange = Array.from({ length: total - index + 1 }, (_, k) => (index + k) / total)
  const stackOutputRange = Array.from({ length: total - index + 1 }, (_, k) => 1 - 0.05 * Math.max(0, k - 1))

  const rawScale = useTransform(scrollYProgress, stackInputRange, stackOutputRange)
  const rawRotate = useTransform(scrollYProgress, [start, end], [0, rotateTarget])

  const scale = useSpring(rawScale, STACK_SPRING)
  const rotate = useSpring(rawRotate, STACK_SPRING)

  const stackPositionClass = isLast
    ? LAST_CARD_POSITION_CLASS
    : STACK_POSITION_CLASSES[Math.min(index, STACK_POSITION_CLASSES.length - 1)]

  return (
    <div className={`sticky ${stackPositionClass} ${isLast ? 'pb-4.5' : ''}`}>
      <motion.div className='origin-center' style={{ scale, rotate }}>
        <Card className='border shadow-none ring-0'>
          <CardContent className='grid grid-cols-1 gap-6 lg:grid-cols-5'>
            <div className='lg:col-span-2'>
              <img
                src={testimonial.image}
                alt={testimonial.doctor}
                className='max-h-78.5 w-full rounded-lg object-cover'
              />
            </div>
            <div className='flex flex-col justify-between lg:col-span-3'>
              <p className='text-base'>{testimonial.description}</p>
              <p className='text-primary text-base'>
                {testimonial.doctor} — {testimonial.specialist}
              </p>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}

// Section header
const TestimonialsComponent = ({ testimonials }: { testimonials: Testimonial[] }) => {
  const listRef = useRef<HTMLDivElement>(null)

  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ['start start', 'end end']
  })

  return (
    <div className='relative grid min-h-[calc(100dvh+1950px)] grid-cols-1 gap-16 md:min-h-[calc(100dvh+1450px)] md:grid-cols-5 lg:min-h-[calc(100dvh+705px)] xl:min-h-[calc(100dvh+935px)]'>
      <MotionPreset
        fade
        blur
        slide={{ direction: 'down', offset: 75 }}
        transition={{ duration: 0.45 }}
        className='relative col-span-2'
      >
        <div className='sticky top-24'>
          <div className='flex flex-col gap-4 text-start'>
            <span className='text-muted-foreground inline-flex w-fit shrink-0 items-center justify-center gap-2 text-base whitespace-nowrap uppercase'>
              <span className='bg-primary size-4 rounded-full' aria-hidden='true' />
              Testimonials
            </span>
            <h2 className='text-2xl font-semibold md:text-3xl lg:text-4xl'>Real Patients, Real Skin Confidence</h2>
            <p className='text-muted-foreground max-w-2xl text-lg'>
              See how PureSkin helps patients feel informed, comfortable, and confident through expert-led skin
              treatments.
            </p>
          </div>
        </div>
      </MotionPreset>
      <MotionPreset
        fade
        blur
        slide={{ direction: 'down', offset: 75 }}
        transition={{ duration: 0.45 }}
        delay={0.3}
        ref={listRef}
        className='relative col-span-3 space-y-7.5'
      >
        {testimonials.map((testimonial, i) => (
          <TestimonialCard
            key={testimonial.id ?? i}
            testimonial={testimonial}
            index={i}
            total={testimonials.length}
            scrollYProgress={scrollYProgress}
          />
        ))}
      </MotionPreset>
    </div>
  )
}

export default TestimonialsComponent
