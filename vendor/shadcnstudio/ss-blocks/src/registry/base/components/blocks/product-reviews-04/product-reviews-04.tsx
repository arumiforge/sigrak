'use client'

import { Fragment, useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { Separator } from '@/components/ui/separator'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Rating } from '@/components/ui/rating'

type ProductReviewsProps = {
  reviewItems: {
    id: number
    image: string
    name: string
    verified: boolean
    rating: number
    description: string
    date: string
    reviewLiked: number
    reviewUnLiked: number
  }[]
}

type Vote = 'liked' | 'unliked'

type LikeCounts = Record<number, { liked: number; unliked: number }>

const ProductReviews = ({ reviewItems }: ProductReviewsProps) => {
  const [likeCounts, setLikeCounts] = useState<LikeCounts>(() => {
    const initialCounts: LikeCounts = {}

    reviewItems.forEach(item => {
      initialCounts[item.id] = {
        liked: item.reviewLiked,
        unliked: item.reviewUnLiked
      }
    })

    return initialCounts
  })

  const [voteStatus, setVoteStatus] = useState<Record<number, Vote>>({})

  function handleVote(itemId: number, vote: Vote) {
    const currentVote = voteStatus[itemId]

    setLikeCounts(prevCounts => {
      if (currentVote === vote) {
        return {
          ...prevCounts,
          [itemId]: {
            ...prevCounts[itemId],
            [vote]: prevCounts[itemId][vote] - 1
          }
        }
      }

      if (currentVote) {
        return {
          ...prevCounts,
          [itemId]: {
            ...prevCounts[itemId],
            [vote]: prevCounts[itemId][vote] + 1,
            [currentVote]: prevCounts[itemId][currentVote] - 1
          }
        }
      }

      return {
        ...prevCounts,
        [itemId]: {
          ...prevCounts[itemId],
          [vote]: prevCounts[itemId][vote] + 1
        }
      }
    })

    setVoteStatus(prev => {
      if (prev[itemId] === vote) {
        const next = { ...prev }

        delete next[itemId]

        return next
      }

      return {
        ...prev,
        [itemId]: vote
      }
    })
  }

  return (
    <section className='bg-muted py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto px-4 sm:max-w-4xl sm:px-6 lg:px-8'>
        <Card className='w-full border-0 shadow-none'>
          <CardContent className='space-y-8'>
            <div className='flex h-full gap-10 max-md:flex-wrap sm:items-center'>
              <div className='flex grow flex-col items-center'>
                <h5 className='mb-3 flex items-baseline justify-center text-4xl font-semibold'>
                  <span className='text-6xl'>4</span> <span>/5</span>
                </h5>
                <Rating readOnly variant='yellow' size={24} value={4.5} precision={0.5} />
                <p className='mt-2 text-center text-base font-medium'>Based on 65 verified reviews</p>
              </div>
              <div>
                <div className='flex w-full items-center gap-3'>
                  <div className='flex items-center gap-0.5'>
                    <span className='text-sm font-semibold'>5</span>
                    <IconPlaceholder
                      lucide='StarIcon'
                      tabler='IconStar'
                      hugeicons='StarIcon'
                      phosphor='StarIcon'
                      remixicon='RiStarLine'
                      className='size-4 fill-amber-500/20 stroke-amber-500/20 text-amber-500/20'
                    />
                  </div>
                  <Progress
                    value={100}
                    className='w-54 **:data-[slot=progress-indicator]:bg-amber-600 **:data-[slot=progress-track]:h-2.5 dark:**:data-[slot=progress-indicator]:bg-amber-400/60'
                  />
                </div>
                <div className='flex items-center gap-3'>
                  <div className='flex items-center gap-0.5'>
                    <span className='text-sm font-semibold'>4</span>
                    <IconPlaceholder
                      lucide='StarIcon'
                      tabler='IconStar'
                      hugeicons='StarIcon'
                      phosphor='StarIcon'
                      remixicon='RiStarLine'
                      className='size-4 fill-amber-500/20 stroke-amber-500/20 text-amber-500/20'
                    />
                  </div>
                  <Progress
                    value={75}
                    className='w-54 **:data-[slot=progress-indicator]:bg-amber-600 **:data-[slot=progress-track]:h-2.5 dark:**:data-[slot=progress-indicator]:bg-amber-400/60'
                  />
                </div>
                <div className='flex items-center gap-3'>
                  <div className='flex items-center gap-0.5'>
                    <span className='text-sm font-semibold'>3</span>
                    <IconPlaceholder
                      lucide='StarIcon'
                      tabler='IconStar'
                      hugeicons='StarIcon'
                      phosphor='StarIcon'
                      remixicon='RiStarLine'
                      className='size-4 fill-amber-500/20 stroke-amber-500/20 text-amber-500/20'
                    />
                  </div>
                  <Progress
                    value={50}
                    className='w-54 **:data-[slot=progress-indicator]:bg-amber-600 **:data-[slot=progress-track]:h-2.5 dark:**:data-[slot=progress-indicator]:bg-amber-400/60'
                  />
                </div>
                <div className='flex items-center gap-3'>
                  <div className='flex items-center gap-0.5'>
                    <span className='text-sm font-semibold'>2</span>
                    <IconPlaceholder
                      lucide='StarIcon'
                      tabler='IconStar'
                      hugeicons='StarIcon'
                      phosphor='StarIcon'
                      remixicon='RiStarLine'
                      className='size-4 fill-amber-500/20 stroke-amber-500/20 text-amber-500/20'
                    />
                  </div>
                  <Progress
                    value={25}
                    className='w-54 **:data-[slot=progress-indicator]:bg-amber-600 **:data-[slot=progress-track]:h-2.5 dark:**:data-[slot=progress-indicator]:bg-amber-400/60'
                  />
                </div>
                <div className='flex items-center justify-end gap-3'>
                  <div className='flex items-center gap-0.5'>
                    <span className='text-sm font-semibold'>1</span>
                    <IconPlaceholder
                      lucide='StarIcon'
                      tabler='IconStar'
                      hugeicons='StarIcon'
                      phosphor='StarIcon'
                      remixicon='RiStarLine'
                      className='size-4 fill-amber-500/20 stroke-amber-500/20 text-amber-500/20'
                    />
                  </div>
                  <Progress
                    value={0}
                    className='w-54 **:data-[slot=progress-indicator]:bg-amber-600 **:data-[slot=progress-track]:h-2.5 dark:**:data-[slot=progress-indicator]:bg-amber-400/60'
                  />
                </div>
              </div>
              <div className='flex grow flex-col items-center gap-4'>
                <Button className='w-full' size='lg'>
                  Write a review
                </Button>
                <Button className='w-full' size='lg' variant='outline'>
                  Ask a question
                </Button>
              </div>
            </div>
          </CardContent>
          <Separator />
          <CardContent className='space-y-2.5 py-5'>
            <h5 className='text-lg font-semibold'>Customer Photos & videos</h5>
            <div className='flex flex-wrap gap-4'>
              <img
                src='https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-reviews/image-9.png'
                alt='T-shirt'
                className='size-18 rounded-sm object-cover'
              />
              <img
                src='https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-reviews/image-8.png'
                alt='T-shirt'
                className='size-18 rounded-sm object-cover'
              />
              <img
                src='https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-reviews/image-7.png'
                alt='T-shirt'
                className='size-18 rounded-sm object-cover'
              />
              <img
                src='https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-reviews/image-6.png'
                alt='T-shirt'
                className='size-18 rounded-sm object-cover'
              />
              <img
                src='https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-reviews/image-5.png'
                alt='T-shirt'
                className='size-18 rounded-sm object-cover'
              />
              <img
                src='https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-reviews/image-4.png'
                alt='T-shirt'
                className='size-18 rounded-sm object-cover'
              />
              <img
                src='https://cdn.shadcnstudio.com/ss-assets/blocks/ecommerce/product-reviews/image-3.png'
                alt='T-shirt'
                className='size-18 rounded-sm object-cover'
              />
            </div>
          </CardContent>
          {reviewItems.map(item => (
            <Fragment key={`${item.name}-${item.id}`}>
              <Separator />
              <CardContent
                key={`${item.name}-${item.id}`}
                className='grid grid-cols-1 items-start gap-6 md:grid-cols-8'
              >
                <div className='flex items-center gap-4 md:col-span-2'>
                  <Avatar className='rounded-ful size-10'>
                    <AvatarImage src={item.image} alt={item.name} />
                    <AvatarFallback className='text-xs'>{item.name}</AvatarFallback>
                  </Avatar>
                  <div className='flex flex-col gap-0.5'>
                    <h5 className='text-base font-semibold'>{item.name}</h5>
                    {item.verified ? (
                      <div className='flex items-center gap-1'>
                        <IconPlaceholder
                          lucide='CircleCheckIcon'
                          tabler='IconCircleCheck'
                          hugeicons='CheckmarkCircle02Icon'
                          phosphor='CheckCircleIcon'
                          remixicon='RiCheckboxCircleLine'
                          className='size-4.5 stroke-green-500 text-green-500'
                        />
                        <span className='text-muted-foreground text-base'>Verified</span>
                      </div>
                    ) : (
                      <div className='flex items-center gap-1'>
                        <IconPlaceholder
                          lucide='CircleXIcon'
                          tabler='IconCircleX'
                          hugeicons='CircleX'
                          phosphor='XCircleIcon'
                          remixicon='RiCloseCircleLine'
                          className='stroke-destructive text-destructive size-4.5'
                        />
                        <span className='text-muted-foreground text-base'>Not Verified</span>
                      </div>
                    )}
                  </div>
                </div>
                <div className='space-y-3 pt-0.5 md:col-span-6'>
                  <Rating readOnly variant='yellow' size={16} value={item.rating} precision={0.5} />
                  <div className='space-y-1'>
                    <p className='text-muted-foreground text-base'>{item.description} </p>
                    <p className='text-muted-foreground text-base font-medium'>{item.date} </p>
                  </div>

                  <div className='flex items-center gap-3'>
                    <div className='flex items-center gap-2'>
                      <Button
                        onClick={() => handleVote(item.id, 'liked')}
                        variant='ghost'
                        className='size-5'
                        size='icon-sm'
                      >
                        <IconPlaceholder
                          lucide='ThumbsUpIcon'
                          tabler='IconThumbUp'
                          hugeicons='ThumbsUpIcon'
                          phosphor='ThumbsUpIcon'
                          remixicon='RiThumbUpLine'
                          className='stroke-muted-foreground'
                        />
                      </Button>
                      <span className='text-muted-foreground text-base font-semibold'>
                        {likeCounts[item.id]?.liked}
                      </span>
                    </div>
                    <div className='flex items-center gap-2'>
                      <Button
                        onClick={() => handleVote(item.id, 'unliked')}
                        variant='ghost'
                        className='size-5'
                        size='icon-sm'
                      >
                        <IconPlaceholder
                          lucide='ThumbsDownIcon'
                          tabler='IconThumbDown'
                          hugeicons='ThumbsDownIcon'
                          phosphor='ThumbsDownIcon'
                          remixicon='RiThumbDownLine'
                          className='stroke-muted-foreground'
                        />
                      </Button>
                      <span className='text-muted-foreground text-base font-semibold'>
                        {likeCounts[item.id]?.unliked}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Fragment>
          ))}
        </Card>
      </div>
    </section>
  )
}

export default ProductReviews
