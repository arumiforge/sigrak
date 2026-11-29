import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { MotionPreset } from '@/components/ui/motion-preset'

import { SocialGlobe } from '@/components/shadcn-studio/blocks/features-section-32/social-glob'

const Features = () => {
  return (
    <section className='h-full bg-linear-to-b from-[#00000C] via-[#000513] to-[#040A1A] py-12 max-lg:flex max-lg:flex-col max-lg:justify-center md:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-6'>
        <div className='flex flex-col items-center gap-2.5 text-center'>
          <Badge variant='outline' className='border-blue-500/20 bg-blue-500/5 text-blue-400 uppercase'>
            Made for the cloud
          </Badge>

          <h2 className='text-3xl font-semibold text-white md:text-4xl lg:text-5xl'>
            Infrastructure That Scales{' '}
            <span className='bg-linear-to-b from-blue-300 to-blue-500 bg-clip-text text-transparent'>Globally</span>
          </h2>

          <p className='text-lg leading-relaxed text-slate-400'>
            Deploy applications closer to your users with secure, reliable, and high-performance cloud infrastructure.
          </p>
        </div>

        <div className='mx-auto my-24 grid w-auto grid-cols-1 items-center justify-items-center gap-6 sm:grid-cols-2 lg:hidden'>
          <Card className='w-66 border border-[#1E90FF]/15 bg-[#06101F] shadow-[0_0_20px_rgba(30,144,255,0.08)] ring-0 backdrop-blur-xl md:justify-self-end'>
            <CardContent className='flex items-start gap-4'>
              <div className='flex size-10 shrink-0 items-center justify-center rounded-full bg-linear-to-b from-[#1A4DBA] to-[#0E276A]'>
                <IconPlaceholder
                  lucide='ZapIcon'
                  tabler='IconBolt'
                  hugeicons='ZapIcon'
                  phosphor='LightningIcon'
                  remixicon='RiFlashlightLine'
                  className='size-5 text-blue-300'
                />
              </div>

              <div className='space-y-1'>
                <h3 className='text-lg font-semibold text-white'>Fast</h3>

                <p className='text-sm leading-relaxed text-slate-400'>Optimised infrastructure for incredible speed.</p>
              </div>
            </CardContent>
          </Card>
          <Card className='w-66 border border-[#1E90FF]/15 bg-[#06101F] shadow-[0_0_20px_rgba(30,144,255,0.08)] ring-0 backdrop-blur-xl'>
            <CardContent className='flex items-start gap-4'>
              <div className='flex size-10 shrink-0 items-center justify-center rounded-full bg-linear-to-b from-[#1A4DBA] to-[#0E276A]'>
                <IconPlaceholder
                  lucide='GlobeIcon'
                  tabler='IconWorld'
                  hugeicons='Globe02Icon'
                  phosphor='GlobeHemisphereWestIcon'
                  remixicon='RiGlobalLine'
                  className='size-5 text-blue-300'
                />
              </div>

              <div className='space-y-1'>
                <h3 className='text-lg font-semibold text-white'>Global</h3>

                <p className='text-sm leading-relaxed text-slate-400'>Deploy close to your users across the world.</p>
              </div>
            </CardContent>
          </Card>
          <Card className='w-66 border border-[#1E90FF]/15 bg-[#06101F] shadow-[0_0_20px_rgba(30,144,255,0.08)] ring-0 backdrop-blur-xl md:justify-self-end'>
            <CardContent className='flex items-start gap-4'>
              <div className='flex size-10 shrink-0 items-center justify-center rounded-full bg-linear-to-b from-[#1A4DBA] to-[#0E276A]'>
                <IconPlaceholder
                  lucide='ShieldIcon'
                  tabler='IconShield'
                  hugeicons='Shield01Icon'
                  phosphor='ShieldIcon'
                  remixicon='RiShieldLine'
                  className='size-5 text-blue-300'
                />
              </div>

              <div className='space-y-1'>
                <h3 className='text-lg font-semibold text-white'>Reliable</h3>

                <p className='text-sm leading-relaxed text-slate-400'>Build with redundancy and failover in mind.</p>
              </div>
            </CardContent>
          </Card>
          <Card className='w-66 border border-[#1E90FF]/15 bg-[#06101F] shadow-[0_0_20px_rgba(30,144,255,0.08)] ring-0 backdrop-blur-xl'>
            <CardContent className='flex items-start gap-4'>
              <div className='flex size-10 shrink-0 items-center justify-center rounded-full bg-linear-to-b from-[#1A4DBA] to-[#0E276A]'>
                <IconPlaceholder
                  lucide='LockIcon'
                  tabler='IconLock'
                  hugeicons='LockIcon'
                  phosphor='LockIcon'
                  remixicon='RiLockLine'
                  className='size-5 text-blue-300'
                />
              </div>

              <div className='space-y-1'>
                <h3 className='text-lg font-semibold text-white'>Secure</h3>

                <p className='text-sm leading-relaxed text-slate-400'>Enterprise-grade security at every layer.</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className='relative mt-12 h-full max-h-180 overflow-visible max-lg:hidden'>
          <div>
            <SocialGlobe />
          </div>
          <MotionPreset
            motionProps={{
              animate: {
                y: [0, -10, 0],
                opacity: 1
              },
              transition: {
                y: {
                  duration: 1.5,
                  repeat: Infinity,
                  ease: 'easeOut',
                  delay: 0
                },
                opacity: {
                  duration: 0.5,
                  delay: 0.9
                }
              }
            }}
            className='lg:absolute lg:top-0 lg:left-0'
          >
            <Card className='w-66 border border-[#1E90FF]/15 bg-[#06101F] shadow-[0_0_20px_rgba(30,144,255,0.08)] ring-0 backdrop-blur-xl'>
              <CardContent className='flex items-start gap-4'>
                <div className='flex size-10 shrink-0 items-center justify-center rounded-full bg-linear-to-b from-[#1A4DBA] to-[#0E276A]'>
                  <IconPlaceholder
                    lucide='ZapIcon'
                    tabler='IconBolt'
                    hugeicons='ZapIcon'
                    phosphor='LightningIcon'
                    remixicon='RiFlashlightLine'
                    className='size-5 text-blue-300'
                  />
                </div>

                <div className='space-y-1'>
                  <h3 className='text-lg font-semibold text-white'>Fast</h3>

                  <p className='text-sm leading-relaxed text-slate-400'>
                    Optimised infrastructure for incredible speed.
                  </p>
                </div>
              </CardContent>
            </Card>
          </MotionPreset>
          <MotionPreset
            motionProps={{
              animate: {
                y: [0, -10, 0],
                opacity: 1
              },
              transition: {
                y: {
                  duration: 1.5,
                  repeat: Infinity,
                  ease: 'easeOut',
                  delay: 0.3
                },
                opacity: {
                  duration: 0.5,
                  delay: 0.9
                }
              }
            }}
            className='lg:absolute lg:top-0 lg:right-0'
          >
            <Card className='w-66 border border-[#1E90FF]/15 bg-[#06101F] shadow-[0_0_20px_rgba(30,144,255,0.08)] ring-0 backdrop-blur-xl'>
              <CardContent className='flex items-start gap-4'>
                <div className='flex size-10 shrink-0 items-center justify-center rounded-full bg-linear-to-b from-[#1A4DBA] to-[#0E276A]'>
                  <IconPlaceholder
                    lucide='GlobeIcon'
                    tabler='IconWorld'
                    hugeicons='Globe02Icon'
                    phosphor='GlobeHemisphereWestIcon'
                    remixicon='RiGlobalLine'
                    className='size-5 text-blue-300'
                  />
                </div>

                <div className='space-y-1'>
                  <h3 className='text-lg font-semibold text-white'>Global</h3>

                  <p className='text-sm leading-relaxed text-slate-400'>Deploy close to your users across the world.</p>
                </div>
              </CardContent>
            </Card>
          </MotionPreset>
          <MotionPreset
            motionProps={{
              animate: {
                y: [0, -10, 0],
                opacity: 1
              },
              transition: {
                y: {
                  duration: 1.5,
                  repeat: Infinity,
                  ease: 'easeOut',
                  delay: 0.6
                },
                opacity: {
                  duration: 0.5,
                  delay: 0.9
                }
              }
            }}
            className='lg:absolute lg:bottom-0 lg:left-[5%]'
          >
            <Card className='w-66 border border-[#1E90FF]/15 bg-[#06101F] shadow-[0_0_20px_rgba(30,144,255,0.08)] ring-0 backdrop-blur-xl'>
              <CardContent className='flex items-start gap-4'>
                <div className='flex size-10 shrink-0 items-center justify-center rounded-full bg-linear-to-b from-[#1A4DBA] to-[#0E276A]'>
                  <IconPlaceholder
                    lucide='ShieldIcon'
                    tabler='IconShield'
                    hugeicons='Shield01Icon'
                    phosphor='ShieldIcon'
                    remixicon='RiShieldLine'
                    className='size-5 text-blue-300'
                  />
                </div>

                <div className='space-y-1'>
                  <h3 className='text-lg font-semibold text-white'>Reliable</h3>

                  <p className='text-sm leading-relaxed text-slate-400'>Build with redundancy and failover in mind.</p>
                </div>
              </CardContent>
            </Card>
          </MotionPreset>
          <MotionPreset
            motionProps={{
              animate: {
                y: [0, -10, 0],
                opacity: 1
              },
              transition: {
                y: {
                  duration: 1.5,
                  repeat: Infinity,
                  ease: 'easeOut',
                  delay: 0.9
                },
                opacity: {
                  duration: 0.5,
                  delay: 0.9
                }
              }
            }}
            className='lg:absolute lg:right-[5%] lg:bottom-0'
          >
            <Card className='w-66 border border-[#1E90FF]/15 bg-[#06101F] shadow-[0_0_20px_rgba(30,144,255,0.08)] ring-0 backdrop-blur-xl'>
              <CardContent className='flex items-start gap-4'>
                <div className='flex size-10 shrink-0 items-center justify-center rounded-full bg-linear-to-b from-[#1A4DBA] to-[#0E276A]'>
                  <IconPlaceholder
                    lucide='LockIcon'
                    tabler='IconLock'
                    hugeicons='LockIcon'
                    phosphor='LockIcon'
                    remixicon='RiLockLine'
                    className='size-5 text-blue-300'
                  />
                </div>

                <div className='space-y-1'>
                  <h3 className='text-lg font-semibold text-white'>Secure</h3>

                  <p className='text-sm leading-relaxed text-slate-400'>Enterprise-grade security at every layer.</p>
                </div>
              </CardContent>
            </Card>
          </MotionPreset>
        </div>
      </div>
    </section>
  )
}

export default Features
