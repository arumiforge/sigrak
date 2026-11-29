'use client'

import { Marquee } from '@/components/ui/marquee'

const AnnouncementBannerPage = () => {
  const dealCategories = [
    { name: 'Deals', color: 'fill-cyan-400' },
    { name: 'Best Value', color: 'fill-indigo-400' },
    { name: "Today's Hot", color: 'fill-lime-400' },
    { name: 'Grab Now', color: 'fill-red-400' },
    { name: 'Price Slash', color: 'fill-yellow-400' },
    { name: 'Weekly Best Deal', color: 'fill-purple-400' },
    { name: 'Big Savings', color: 'fill-emerald-400' },
    { name: 'Fresh Deals', color: 'fill-red-400' }
  ]

  const StarIcon = ({ color }: { color: string }) => (
    <svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 25 25' fill='none' className='shrink-0'>
      <path
        d='M12 0L14.5456 9.45442L24 12L14.5456 14.5456L12 24L9.45442 14.5456L0 12L9.45442 9.45442L12 0Z'
        className={color}
      />
    </svg>
  )

  // Create multiple copies for looping effect
  const loopedCategories = [...dealCategories, ...dealCategories, ...dealCategories]

  return (
    <div className='flex h-150 items-start justify-center'>
      <div className='mt-auto w-full bg-black'>
        <div className='relative mx-auto py-3 md:py-5.5'>
          <div className='scrollbar-hide flex items-center justify-center overflow-hidden'>
            <Marquee pauseOnHover duration={60} gap={1.5} className='*:gap-7'>
              {loopedCategories.map((category, index) => (
                <div key={`${category.name}-${index}`} className='flex items-center gap-4'>
                  <p className='text-2xl font-medium whitespace-nowrap text-white'>{category.name}</p>
                  {index < loopedCategories.length - 1 && (
                    <StarIcon color={category.color || dealCategories[0].color} />
                  )}
                </div>
              ))}
            </Marquee>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AnnouncementBannerPage
