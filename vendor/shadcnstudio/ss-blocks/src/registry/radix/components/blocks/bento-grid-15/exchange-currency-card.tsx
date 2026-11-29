'use client'

import { useEffect, useState } from 'react'

import { motion, AnimatePresence } from 'motion/react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Card, CardContent } from '@/components/ui/card'
import { MotionPreset } from '@/components/ui/motion-preset'

import { cn } from '@/lib/utils'

const ExchangeCurrencyCard = () => {
  const [isCompleted, setIsCompleted] = useState(false)

  useEffect(() => {
    const processingTimer = setTimeout(() => {
      setIsCompleted(true)
    }, 2800)

    const resetTimer = setTimeout(() => {
      setIsCompleted(false)
    }, 5000)

    return () => {
      clearTimeout(processingTimer)
      clearTimeout(resetTimer)
    }
  }, [isCompleted])

  return (
    <Card className='bg-muted h-full shadow-none ring-0'>
      <MotionPreset fade blur slide={{ direction: 'down', offset: 15 }} delay={1.95} className='min-h-55'>
        <CardContent className='flex h-full flex-col items-center gap-2'>
          <div className='flex items-center justify-center'>
            <motion.div
              className='flex justify-center'
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.5,
                ease: [0.22, 1, 0.36, 1]
              }}
            >
              <div className='relative flex items-center justify-center'>
                <motion.div
                  className='absolute inset-0 rounded-full bg-emerald-500/10 blur-2xl dark:bg-emerald-500/5'
                  initial={{ opacity: 0 }}
                  animate={{
                    opacity: [0, 1, 0.8]
                  }}
                  transition={{
                    duration: 1.5,
                    times: [0, 0.5, 1],
                    ease: [0.22, 1, 0.36, 1]
                  }}
                />
                <AnimatePresence mode='wait'>
                  {!isCompleted ? (
                    <motion.div
                      key='progress'
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{
                        opacity: 0,
                        rotate: 360
                      }}
                      transition={{
                        duration: 0.6,
                        ease: 'easeInOut'
                      }}
                      className='bg-primary text-primary-foreground flex size-11 items-center justify-center rounded-full'
                    >
                      <div className='relative z-10'>
                        <motion.div
                          className='absolute inset-0 rounded-full border-2 border-transparent'
                          animate={{
                            rotate: 360,
                            scale: [1, 1.02, 1]
                          }}
                          transition={{
                            rotate: {
                              duration: 3,
                              repeat: Infinity,
                              ease: 'linear'
                            },
                            scale: {
                              duration: 2,
                              repeat: Infinity,
                              ease: 'easeInOut'
                            }
                          }}
                        />
                        <IconPlaceholder
                          lucide='ArrowUpDownIcon'
                          tabler='IconArrowsDownUp'
                          hugeicons='ArrowUpDownIcon'
                          phosphor='ArrowsDownUpIcon'
                          remixicon='RiArrowUpDownLine'
                          className='size-5'
                        />
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key='completed'
                      initial={{
                        opacity: 0,
                        rotate: -180
                      }}
                      animate={{
                        opacity: 1,
                        rotate: 0
                      }}
                      transition={{
                        duration: 0.6,
                        ease: 'easeInOut'
                      }}
                      className='bg-primary text-primary-foreground flex size-11 items-center justify-center rounded-full'
                    >
                      <IconPlaceholder
                        lucide='CheckIcon'
                        tabler='IconCheck'
                        hugeicons='Tick02Icon'
                        phosphor='CheckIcon'
                        remixicon='RiCheckLine'
                        className='size-5'
                        strokeWidth={3.5}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </div>
          <div className='flex w-71.75 flex-col'>
            <motion.div
              className='w-full space-y-3 text-center'
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: 0.3,
                duration: 0.8,
                ease: [0.22, 1, 0.36, 1]
              }}
            >
              <AnimatePresence mode='wait'>
                {isCompleted ? (
                  <motion.p
                    key='completed-title'
                    className='text-muted-foreground text-xs'
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{
                      duration: 0.5,
                      ease: [0.22, 1, 0.36, 1]
                    }}
                  >
                    Transfer Completed
                  </motion.p>
                ) : (
                  <motion.p
                    key='progress-title'
                    className='text-muted-foreground text-xs'
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{
                      duration: 0.5,
                      ease: [0.22, 1, 0.36, 1]
                    }}
                  >
                    Processing Transaction...
                  </motion.p>
                )}
              </AnimatePresence>
              <div className='mt-4 flex items-center gap-4'>
                <motion.div
                  className='relative flex-1'
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{
                    duration: 0.3,
                    ease: [0.22, 1, 0.36, 1]
                  }}
                >
                  <motion.div
                    className='relative flex flex-col items-start'
                    initial={{ gap: '12px' }}
                    animate={{
                      gap: isCompleted ? '0px' : '12px'
                    }}
                    transition={{
                      duration: 0.6,
                      ease: [0.32, 0.72, 0, 1]
                    }}
                  >
                    <motion.div
                      className={cn(
                        'bg-card flex w-full justify-between rounded-xl px-3 py-1.5',
                        isCompleted && 'rounded-b-none border-b-0'
                      )}
                      animate={{
                        y: 0,
                        scale: 1
                      }}
                      transition={{
                        duration: 0.6,
                        ease: [0.32, 0.72, 0, 1]
                      }}
                    >
                      <div className='space-y-1.5'>
                        <motion.span
                          className='text-muted-foreground flex items-center gap-1.5 text-xs'
                          initial={{ opacity: 1 }}
                          animate={{ opacity: 1 }}
                          transition={{
                            duration: 0.3,
                            ease: [0.22, 1, 0.36, 1]
                          }}
                        >
                          <IconPlaceholder
                            lucide='ArrowUpIcon'
                            tabler='IconArrowUp'
                            hugeicons='ArrowUp02Icon'
                            phosphor='ArrowUpIcon'
                            remixicon='RiArrowUpLine'
                            className='size-4'
                          />
                          From
                        </motion.span>
                        <div className='flex flex-col gap-1.5'>
                          <motion.div
                            className='group flex items-center gap-2.5'
                            initial={{ opacity: 1 }}
                            animate={{ opacity: 1 }}
                            transition={{
                              duration: 0.3,
                              ease: [0.22, 1, 0.36, 1]
                            }}
                          >
                            <motion.span
                              className='inline-flex size-6 items-center justify-center rounded-md border text-sm font-medium transition-colors duration-300'
                              whileHover={{
                                scale: 1.05
                              }}
                              transition={{
                                type: 'spring',
                                stiffness: 400,
                                damping: 10
                              }}
                            >
                              <IconPlaceholder
                                lucide='DollarSignIcon'
                                tabler='IconCurrencyDollar'
                                hugeicons='Dollar02Icon'
                                phosphor='CurrencyDollarIcon'
                                remixicon='RiMoneyDollarCircleLine'
                                className='size-3'
                              />
                            </motion.span>
                            <AnimatePresence mode='wait'>
                              <motion.span
                                key={isCompleted ? 'completed-amount' : 'processing-amount'}
                                initial={{
                                  opacity: isCompleted ? 1 : 0.5
                                }}
                                animate={{
                                  opacity: isCompleted ? 1 : 0.5
                                }}
                                exit={{
                                  opacity: isCompleted ? 1 : 0.5
                                }}
                                transition={{
                                  duration: 0.3,
                                  ease: [0.22, 1, 0.36, 1]
                                }}
                              >
                                $800
                              </motion.span>
                            </AnimatePresence>
                          </motion.div>
                        </div>
                      </div>

                      <div className='flex flex-col items-end gap-3.5'>
                        <Avatar className='size-5'>
                          <AvatarImage
                            src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-5.png'
                            alt='Hallie Richards'
                          />
                          <AvatarFallback className='text-xs'>HR</AvatarFallback>
                        </Avatar>
                        <motion.span
                          className='text-muted-foreground text-xs'
                          initial={{ opacity: 1 }}
                          animate={{ opacity: 1 }}
                          transition={{
                            duration: 0.3,
                            ease: [0.22, 1, 0.36, 1]
                          }}
                        >
                          John Carter
                        </motion.span>
                      </div>
                    </motion.div>
                    <motion.div
                      className={cn(
                        'bg-card flex w-full justify-between rounded-xl px-3 py-1.5',
                        isCompleted && 'rounded-t-none border-t-0'
                      )}
                      animate={{
                        y: 0,
                        scale: 1
                      }}
                      transition={{
                        duration: 0.6,
                        ease: [0.32, 0.72, 0, 1]
                      }}
                    >
                      <div className='space-y-1.5'>
                        <motion.span
                          className='text-muted-foreground flex items-center gap-1.5 text-xs'
                          initial={{ opacity: 1 }}
                          animate={{ opacity: 1 }}
                          transition={{
                            duration: 0.3,
                            ease: [0.22, 1, 0.36, 1]
                          }}
                        >
                          <IconPlaceholder
                            lucide='ArrowDownIcon'
                            tabler='IconArrowDown'
                            hugeicons='ArrowDown02Icon'
                            phosphor='ArrowDownIcon'
                            remixicon='RiArrowDownLine'
                            className='size-4'
                          />
                          To
                        </motion.span>
                        <div className='flex flex-col gap-1.5'>
                          <motion.div
                            className='group flex items-center gap-2.5'
                            initial={{ opacity: 1 }}
                            animate={{ opacity: 1 }}
                            transition={{
                              duration: 0.3,
                              ease: [0.22, 1, 0.36, 1]
                            }}
                          >
                            <motion.span
                              className='inline-flex size-6 items-center justify-center rounded-md border text-sm font-medium transition-colors duration-300'
                              whileHover={{
                                scale: 1.05
                              }}
                              transition={{
                                type: 'spring',
                                stiffness: 400,
                                damping: 10
                              }}
                            >
                              <IconPlaceholder
                                lucide='EuroIcon'
                                tabler='IconCurrencyEuro'
                                hugeicons='EuroIcon'
                                phosphor='CurrencyEurIcon'
                                remixicon='RiMoneyEuroCircleLine'
                                className='size-3'
                              />
                            </motion.span>
                            <AnimatePresence mode='wait'>
                              <motion.span
                                key={isCompleted ? 'completed-amount' : 'processing-amount'}
                                initial={{
                                  opacity: isCompleted ? 1 : 0.5
                                }}
                                animate={{
                                  opacity: isCompleted ? 1 : 0.5
                                }}
                                exit={{
                                  opacity: isCompleted ? 1 : 0.5
                                }}
                                transition={{
                                  duration: 0.3,
                                  ease: [0.22, 1, 0.36, 1]
                                }}
                              >
                                $678
                              </motion.span>
                            </AnimatePresence>
                          </motion.div>
                        </div>
                      </div>

                      <div className='flex flex-col items-end gap-3.5'>
                        <Avatar className='size-5'>
                          <AvatarImage
                            src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-3.png'
                            alt='Dustin porier'
                          />
                          <AvatarFallback className='text-xs'>DP</AvatarFallback>
                        </Avatar>
                        <motion.span
                          className='text-muted-foreground text-xs'
                          initial={{ opacity: 1 }}
                          animate={{ opacity: 1 }}
                          transition={{
                            duration: 0.3,
                            ease: [0.22, 1, 0.36, 1]
                          }}
                        >
                          Dustin porier
                        </motion.span>
                      </div>
                    </motion.div>
                  </motion.div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </CardContent>
      </MotionPreset>
      <CardContent className='flex flex-col gap-4 md:items-center'>
        <MotionPreset
          component='h3'
          fade
          blur
          slide={{ direction: 'down', offset: 15 }}
          delay={2.1}
          className='text-2xl font-semibold md:text-center'
        >
          Exchange currency with ease
        </MotionPreset>
        <MotionPreset
          component='p'
          fade
          blur
          slide={{ direction: 'down', offset: 15 }}
          delay={2.25}
          className='text-muted-foreground text-lg md:text-center'
        >
          Send and receive money across currencies effortlessly and securely.
        </MotionPreset>
      </CardContent>
    </Card>
  )
}

export default ExchangeCurrencyCard
