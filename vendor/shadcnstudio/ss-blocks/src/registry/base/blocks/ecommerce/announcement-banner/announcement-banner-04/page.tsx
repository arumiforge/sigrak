'use client'

import { useEffect, useRef, useState } from 'react'

import { create } from 'canvas-confetti'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { Button } from '@/components/ui/button'

const AnnouncementBannerPage = () => {
  const [isVisible, setIsVisible] = useState(true)
  const bannerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const confettiInstance = useRef<ReturnType<typeof create> | null>(null)

  const [timeLeft, setTimeLeft] = useState({
    days: 1,
    hours: 11,
    minutes: 43,
    seconds: 6
  })

  useEffect(() => {
    if (!bannerRef.current) return

    // Create canvas element for confetti
    const canvas = document.createElement('canvas')

    canvas.style.position = 'absolute'
    canvas.style.top = '0'
    canvas.style.left = '0'
    canvas.style.width = '100%'
    canvas.style.height = '100%'
    canvas.style.pointerEvents = 'none'
    canvas.style.zIndex = '10'

    bannerRef.current.appendChild(canvas)
    canvasRef.current = canvas

    // Create confetti instance bound to our canvas
    const myConfetti = create(canvas, {
      resize: true,
      useWorker: true
    })

    confettiInstance.current = myConfetti

    // Check if screen is small (mobile/tablet)
    const isSmallScreen = () => window.innerWidth < 1024

    // Counter to limit confetti bursts
    let leftCount = 0
    let rightCount = 0
    const maxBursts = 5

    // Function to shoot confetti from left side
    const shootLeft = () => {
      if (leftCount >= maxBursts) {
        if (leftInterval) clearInterval(leftInterval)

        return
      }

      leftCount++
      myConfetti({
        angle: 60,
        spread: 50,
        origin: { x: 0, y: 0.8 },
        colors: ['#F9D976', '#D4AF37', '#B8860B'],
        ticks: 300,
        gravity: 0.5,
        scalar: 0.7,
        drift: 0.1,
        startVelocity: 25
      })
    }

    // Function to shoot confetti from right side
    const shootRight = () => {
      if (rightCount >= maxBursts) {
        if (rightInterval) clearInterval(rightInterval)

        return
      }

      rightCount++
      myConfetti({
        angle: 120,
        spread: 50,
        origin: { x: 1, y: 0.8 },
        colors: ['#F9D976', '#D4AF37', '#B8860B'],
        ticks: 300,
        gravity: 0.5,
        scalar: 0.7,
        drift: -0.1,
        startVelocity: 25
      })
    }

    // Initial burst
    shootLeft()

    if (!isSmallScreen()) {
      shootRight()
    }

    // Continuous confetti with slower intervals
    const leftInterval: NodeJS.Timeout | null = setInterval(shootLeft, 800)
    let rightInterval: NodeJS.Timeout | null = null

    if (!isSmallScreen()) {
      rightInterval = setInterval(shootRight, 800)
    }

    // Handle window resize to adjust confetti
    const handleResize = () => {
      if (isSmallScreen() && rightInterval) {
        clearInterval(rightInterval)
        rightInterval = null
      } else if (!isSmallScreen() && !rightInterval && rightCount < maxBursts) {
        rightInterval = setInterval(shootRight, 800)
      }
    }

    window.addEventListener('resize', handleResize)

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        let { days, hours, minutes, seconds } = prev

        // Countdown logic
        if (seconds > 0) {
          seconds--
        } else if (minutes > 0) {
          minutes--
          seconds = 59
        } else if (hours > 0) {
          hours--
          minutes = 59
          seconds = 59
        } else if (days > 0) {
          days--
          hours = 23
          minutes = 59
          seconds = 59
        }

        return { days, hours, minutes, seconds }
      })
    }, 1000)

    return () => {
      clearInterval(timer)
      clearInterval(leftInterval)

      if (rightInterval) {
        clearInterval(rightInterval)
      }

      window.removeEventListener('resize', handleResize)

      if (confettiInstance.current) {
        confettiInstance.current.reset()
      }

      if (canvasRef.current && canvasRef.current.parentNode) {
        canvasRef.current.parentNode.removeChild(canvasRef.current)
      }
    }
  }, [])

  if (!isVisible) return null

  return (
    <div className='flex h-150 items-start justify-center'>
      <div ref={bannerRef} className='relative mt-auto w-full overflow-hidden bg-linear-to-r from-red-500 to-red-700'>
        <div className='relative container mx-auto flex flex-wrap items-center justify-center gap-4 px-5 py-3.5 max-md:flex-col sm:gap-8.75 sm:max-md:items-start'>
          <div className='flex items-center gap-4.5 max-sm:flex-col'>
            <div className='flex h-15.75 w-15.75 shrink-0 items-center justify-center rounded-full bg-white'>
              <img
                src='https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/announcement-banner/image-02.png'
                alt='Sale'
              />
            </div>
            <div className='space-y-0.5'>
              <h3 className='text-xl font-semibold text-white sm:text-2xl'>Our Christmas Sale Is Here!</h3>
              <p className='text-sm text-white/80 max-sm:hidden max-sm:max-w-xs max-sm:text-center'>
                Enjoy 20% off your favourites.{' '}
                <a href='#' className='underline underline-offset-2'>
                  Shop now
                </a>{' '}
                before the deal ends!
              </p>
            </div>
          </div>

          <div className='flex flex-wrap items-center justify-center gap-6 max-sm:flex-col sm:items-start sm:gap-8.75'>
            <div className='flex gap-4'>
              <div className='text-center'>
                <div className='flex h-9 w-9 items-center justify-center rounded-sm bg-white/12'>
                  <span className='text-xl font-medium text-white'>{String(timeLeft.days).padStart(2, '0')}</span>
                </div>
                <p className='mt-1 text-xs text-white'>Days</p>
              </div>
              <div className='text-center'>
                <div className='flex h-9 w-9 items-center justify-center rounded-sm bg-white/12'>
                  <span className='text-xl font-medium text-white'>{String(timeLeft.hours).padStart(2, '0')}</span>
                </div>
                <p className='mt-1 text-xs text-white'>Hours</p>
              </div>
              <div className='text-center'>
                <div className='flex h-9 w-9 items-center justify-center rounded-sm bg-white/12'>
                  <span className='text-xl font-medium text-white'>{String(timeLeft.minutes).padStart(2, '0')}</span>
                </div>
                <p className='mt-1 text-xs text-white'>Minutes</p>
              </div>
              <div className='text-center'>
                <div className='flex h-9 w-9 items-center justify-center rounded-sm bg-white/12'>
                  <span className='text-xl font-medium text-white'>{String(timeLeft.seconds).padStart(2, '0')}</span>
                </div>
                <p className='mt-1 text-xs text-white'>Seconds</p>
              </div>
            </div>

            <div className='flex flex-col items-center gap-1'>
              <div>
                <Button className='h-6.5 rounded-md bg-white px-2! text-xs font-medium text-red-600 hover:bg-gray-100'>
                  Shop & save today
                </Button>
              </div>
              <Button
                variant='link'
                size='sm'
                className='h-7 px-2 text-sm text-white hover:text-gray-200 max-sm:hidden'
                onClick={() => setIsVisible(false)}
              >
                No thanks
              </Button>
            </div>
          </div>

          <Button
            variant='ghost'
            size='icon'
            className='absolute top-4 right-4 h-6 w-6 text-white hover:bg-red-700 hover:text-white'
            onClick={() => setIsVisible(false)}
          >
            <IconPlaceholder
              lucide='XIcon'
              tabler='IconX'
              hugeicons='Cancel01Icon'
              phosphor='XIcon'
              remixicon='RiCloseLine'
              className='size-6'
            />
            <span className='sr-only'>Close</span>
          </Button>
        </div>
      </div>
    </div>
  )
}

export default AnnouncementBannerPage
