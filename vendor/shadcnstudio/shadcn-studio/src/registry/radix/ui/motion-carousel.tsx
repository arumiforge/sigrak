'use client'

import * as React from 'react'

import { motion, type Transition } from 'motion/react'
import type { EmblaOptionsType, EmblaCarouselType } from 'embla-carousel'
import useEmblaCarousel from 'embla-carousel-react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/registry/radix/ui/button'

type PropType = {
  slides: number[]
  options?: EmblaOptionsType
  images?: string[]
}

type EmblaControls = {
  selectedIndex: number
  scrollSnaps: number[]
  prevDisabled: boolean
  nextDisabled: boolean
  onDotClick: (index: number) => void
  onPrev: () => void
  onNext: () => void
}

type DotButtonProps = {
  selected?: boolean
  label: string
  onClick: () => void
}

const transition: Transition = {
  stiffness: 240,
  damping: 24,
  mass: 1
}

const useEmblaControls = (emblaApi: EmblaCarouselType | undefined): EmblaControls => {
  const [selectedIndex, setSelectedIndex] = React.useState(0)
  const [scrollSnaps, setScrollSnaps] = React.useState<number[]>([])
  const [prevDisabled, setPrevDisabled] = React.useState(true)
  const [nextDisabled, setNextDisabled] = React.useState(true)

  const onDotClick = React.useCallback((index: number) => emblaApi?.scrollTo(index), [emblaApi])

  const onPrev = React.useCallback(() => emblaApi?.scrollPrev(), [emblaApi])
  const onNext = React.useCallback(() => emblaApi?.scrollNext(), [emblaApi])

  const updateSelectionState = (api: EmblaCarouselType) => {
    setSelectedIndex(api.selectedScrollSnap())
    setPrevDisabled(!api.canScrollPrev())
    setNextDisabled(!api.canScrollNext())
  }

  const onInit = React.useCallback((api: EmblaCarouselType) => {
    setScrollSnaps(api.scrollSnapList())
    updateSelectionState(api)
  }, [])

  const onSelect = React.useCallback((api: EmblaCarouselType) => {
    updateSelectionState(api)
  }, [])

  React.useEffect(() => {
    if (!emblaApi) return

    onInit(emblaApi)
    emblaApi.on('reInit', onInit).on('select', onSelect)

    return () => {
      emblaApi.off('reInit', onInit).off('select', onSelect)
    }
  }, [emblaApi, onInit, onSelect])

  return {
    selectedIndex,
    scrollSnaps,
    prevDisabled,
    nextDisabled,
    onDotClick,
    onPrev,
    onNext
  }
}

function MotionCarousel(props: PropType) {
  const { slides, options, images } = props
  const [emblaRef, emblaApi] = useEmblaCarousel(options)

  const { selectedIndex, scrollSnaps, prevDisabled, nextDisabled, onDotClick, onPrev, onNext } =
    useEmblaControls(emblaApi)

  return (
    <div className='w-full space-y-4 [--slide-height:9rem] [--slide-size:55%] [--slide-spacing:1.5rem] sm:[--slide-height:13rem] md:[--slide-height:18rem]'>
      <div className='overflow-hidden' ref={emblaRef}>
        <div className='flex touch-pan-y touch-pinch-zoom'>
          {slides.map(index => {
            const isActive = index === selectedIndex

            return (
              <motion.div
                key={index}
                className='mr-(--slide-spacing) flex h-(--slide-height) min-w-0 flex-none basis-(--slide-size)'
              >
                <motion.div
                  className='flex size-full items-center justify-center overflow-hidden rounded-xl select-none'
                  initial={false}
                  animate={{
                    scale: isActive ? 1 : 0.9
                  }}
                  transition={transition}
                >
                  {images?.[index] ? (
                    <img src={images[index]} alt={`Slide ${index + 1}`} className='size-full object-cover' />
                  ) : (
                    index + 1
                  )}
                </motion.div>
              </motion.div>
            )
          })}
        </div>
      </div>

      <div className='flex justify-between'>
        <Button size='icon' onClick={onPrev} disabled={prevDisabled}>
          <IconPlaceholder
            lucide='ChevronLeftIcon'
            tabler='IconChevronLeft'
            hugeicons='ArrowLeft01Icon'
            phosphor='CaretLeftIcon'
            remixicon='RiArrowLeftSLine'
            className='size-5'
          />
        </Button>

        <div className='flex flex-wrap items-center justify-end gap-2'>
          {scrollSnaps.map((_, index) => (
            <DotButton
              key={index}
              label={`Slide ${index + 1}`}
              selected={index === selectedIndex}
              onClick={() => onDotClick(index)}
            />
          ))}
        </div>

        <Button size='icon' onClick={onNext} disabled={nextDisabled}>
          <IconPlaceholder
            lucide='ChevronRightIcon'
            tabler='IconChevronRight'
            hugeicons='ArrowRight01Icon'
            phosphor='CaretRightIcon'
            remixicon='RiArrowRightSLine'
            className='size-5'
          />
        </Button>
      </div>
    </div>
  )
}

function DotButton({ selected = false, label, onClick }: DotButtonProps) {
  return (
    <motion.button
      type='button'
      onClick={onClick}
      layout
      initial={false}
      className='bg-primary text-primary-foreground flex cursor-pointer items-center justify-center rounded-full border-none text-sm select-none'
      animate={{
        width: selected ? 68 : 12,
        height: selected ? 28 : 12
      }}
      transition={transition}
    >
      <motion.span
        layout
        initial={false}
        className='block px-3 py-1 whitespace-nowrap'
        animate={{
          opacity: selected ? 1 : 0,
          scale: selected ? 1 : 0,
          filter: selected ? 'blur(0px)' : 'blur(4px)'
        }}
        transition={transition}
      >
        {label}
      </motion.span>
    </motion.button>
  )
}

export { MotionCarousel }
