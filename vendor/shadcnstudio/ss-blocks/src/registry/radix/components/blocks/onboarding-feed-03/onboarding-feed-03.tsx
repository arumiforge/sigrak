'use client'

import { useId, useState } from 'react'

import Link from 'next/link'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage, AvatarGroup, AvatarGroupCount } from '@/components/ui/avatar'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const avatars = [
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-3.png',
    fallback: 'OS',
    name: 'Olivia Sparks'
  },
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-6.png',
    fallback: 'HL',
    name: 'Howard Lloyd'
  },
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-5.png',
    fallback: 'HR',
    name: 'Hallie Richards'
  }
]

function OnboardingFeed() {
  const id = useId()

  const total = 4
  const [completed, setCompleted] = useState<Set<number>>(new Set())
  const [openItem, setOpenItem] = useState<string>('item-1')

  const handleComplete = (index: number) => {
    setCompleted(prev => {
      const next = new Set(prev)

      next.add(index)

      return next
    })

    // close current and open next accordion item (if any)
    const nextIndex = index + 1

    if (nextIndex < total) {
      setOpenItem(`item-${nextIndex + 1}`)
    } else {
      // last item completed — close all
      setOpenItem('')
    }
  }

  const progress = Math.round((completed.size / total) * 100)

  return (
    <div className='space-y-6'>
      <Card className='w-full max-w-sm sm:max-w-lg'>
        <CardHeader>
          <CardTitle className='leading-none font-semibold'>Getting started</CardTitle>
          <CardDescription>
            Follow the steps to set up your workspace. This allows you to create your first dashboard.
          </CardDescription>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div className='space-y-2'>
            <p className='text-sm'>
              Step: {completed.size}/{total}
            </p>
            <Progress value={progress} className='w-full' />
          </div>
          <Accordion
            type='single'
            value={openItem}
            onValueChange={setOpenItem}
            collapsible
            className='w-full space-y-3 overflow-visible border-0 [&>*>[data-slot="accordion-content"]]:px-0'
          >
            {/* Sign Up */}
            <AccordionItem value='item-1' className='rounded-md border! bg-transparent sm:min-w-md'>
              <AccordionTrigger className='items-center px-5'>
                <span className='flex items-center gap-2'>
                  {completed.has(0) ? (
                    <IconPlaceholder
                      lucide='CircleCheckIcon'
                      tabler='IconCircleCheck'
                      hugeicons='CheckmarkCircle02Icon'
                      phosphor='CheckCircleIcon'
                      remixicon='RiCheckboxCircleLine'
                      className='size-4 shrink-0'
                    />
                  ) : (
                    <IconPlaceholder
                      lucide='CircleDashedIcon'
                      tabler='IconCircleDashed'
                      hugeicons='DashedLineCircleIcon'
                      phosphor='CircleDashedIcon'
                      remixicon='RiCircleLine'
                      className='size-4 shrink-0'
                    />
                  )}
                  <span>Sign up and create an account</span>
                </span>
              </AccordionTrigger>
              <AccordionContent className='px-5'>
                <div className='bg-muted flex flex-col items-center justify-center gap-2 rounded-md px-5 py-4'>
                  <IconPlaceholder
                    lucide='LogInIcon'
                    tabler='IconLogin'
                    hugeicons='LoginIcon'
                    phosphor='SignInIcon'
                    remixicon='RiLoginBoxLine'
                    className='size-6 shrink-0'
                  />
                  <span className='text-base font-medium'>Sign up</span>
                  <span className='text-muted-foreground max-w-xs text-center text-sm'>
                    To get started, Sign up with your organization account from your company.
                  </span>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button size='sm' className='mt-5' disabled={false}>
                        Sign up
                      </Button>
                    </DialogTrigger>
                    <DialogContent className='to-card bg-linear-to-b from-green-100 to-40% bg-size-[100%_101%] sm:max-w-sm dark:from-green-900'>
                      <DialogHeader className='items-center'>
                        <DialogTitle>Sign Up</DialogTitle>
                        <DialogDescription>Start your 60-day free trial now.</DialogDescription>
                      </DialogHeader>
                      <form className='flex flex-col gap-4'>
                        <div className='grid grid-cols-2 gap-4'>
                          <div className='grid gap-3'>
                            <Label htmlFor='first-name'>First Name</Label>
                            <Input id='first-name' name='firstname' placeholder='John' />
                          </div>
                          <div className='grid gap-3'>
                            <Label htmlFor='last-name'>Last Name</Label>
                            <Input id='last-name' name='lastname' placeholder='Doe' />
                          </div>
                        </div>
                        <div className='grid gap-3'>
                          <Label htmlFor='email'>Email</Label>
                          <Input type='email' id='email' name='useremail' placeholder='example@gmail.com' />
                        </div>
                        <div className='grid gap-3'>
                          <Label htmlFor='password'>Password</Label>
                          <Input type='password' id='password' name='userpassword' placeholder='Password' />
                        </div>
                        <div className='flex items-center gap-2'>
                          <Checkbox
                            id={id}
                            className='focus-visible:ring-green-600/20 data-[state=checked]:border-green-600 data-[state=checked]:bg-green-600 dark:text-white dark:focus-visible:ring-green-400/40 dark:data-[state=checked]:border-green-400 dark:data-[state=checked]:bg-green-400'
                            defaultChecked
                          />
                          <Label htmlFor={id} className='gap-1'>
                            I agree with
                            <Link href='#' className='underline'>
                              condition
                            </Link>
                            and
                            <Link href='#' className='underline'>
                              privacy policy
                            </Link>
                          </Label>
                        </div>
                      </form>
                      <div className='flex flex-col gap-2 pt-4'>
                        <DialogClose asChild>
                          <Button
                            className='bg-green-600 text-white hover:bg-green-600 focus-visible:ring-green-600 dark:bg-green-400 dark:hover:bg-green-400 dark:focus-visible:ring-green-400'
                            onClick={() => handleComplete(0)}
                          >
                            Start your trial
                          </Button>
                        </DialogClose>
                        <div className='before:bg-border after:bg-border flex items-center gap-4 before:h-px before:flex-1 after:h-px after:flex-1'>
                          <span className='text-muted-foreground text-xs'>Or</span>
                        </div>
                        <Button variant='outline'>
                          <img
                            src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/google-icon.png?width=20&height=20&format=auto'
                            alt='Google Icon'
                            className='size-5'
                          />
                          <span className='flex justify-center'>Continue with Google</span>
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </AccordionContent>
            </AccordionItem>
            {/* Subscribe */}
            <AccordionItem value='item-2' className='rounded-md border! bg-transparent sm:min-w-md'>
              <AccordionTrigger className='items-center px-5'>
                <span className='flex items-center gap-2'>
                  {completed.has(1) ? (
                    <IconPlaceholder
                      lucide='CircleCheckIcon'
                      tabler='IconCircleCheck'
                      hugeicons='CheckmarkCircle02Icon'
                      phosphor='CheckCircleIcon'
                      remixicon='RiCheckboxCircleLine'
                      className='size-4 shrink-0'
                    />
                  ) : (
                    <IconPlaceholder
                      lucide='CircleDashedIcon'
                      tabler='IconCircleDashed'
                      hugeicons='DashedLineCircleIcon'
                      phosphor='CircleDashedIcon'
                      remixicon='RiCircleLine'
                      className='size-4 shrink-0'
                    />
                  )}
                  <span>Subscribe</span>
                </span>
              </AccordionTrigger>
              <AccordionContent className='px-5'>
                <div className='bg-muted flex flex-col items-center justify-center gap-2 rounded-md px-5 py-4'>
                  <IconPlaceholder
                    lucide='DollarSignIcon'
                    tabler='IconCurrencyDollar'
                    hugeicons='Dollar02Icon'
                    phosphor='CurrencyDollarIcon'
                    remixicon='RiMoneyDollarCircleLine'
                    className='size-6 shrink-0'
                  />
                  <p className='text-base font-medium'>Subscribe</p>
                  <p className='text-muted-foreground max-w-xs text-center text-sm'>
                    To get started, subscribe with your organization account from your company.
                  </p>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button size='sm' className='mt-5' disabled={!completed.has(0)}>
                        Subscribe
                      </Button>
                    </DialogTrigger>
                    <DialogContent className='sm:max-w-lg'>
                      <DialogHeader className='text-center'>
                        <DialogTitle className='text-xl'>Subscribe blog for latest updates</DialogTitle>
                        <DialogDescription className='text-base'>
                          Subscribe to our blog to stay updated with the latest posts and news. Simply enter your email
                          address and click &apos;Subscribe&apos; to receive notifications.
                        </DialogDescription>
                      </DialogHeader>
                      <form className='flex gap-4' onSubmit={e => e.preventDefault()}>
                        <div className='grid grow gap-3'>
                          <Label htmlFor='email'>Email</Label>
                          <Input type='email' id='email' name='email' placeholder='example@gmail.com' required />
                        </div>
                        <DialogClose asChild>
                          <Button type='button' className='self-end' onClick={() => handleComplete(1)}>
                            Subscribe
                          </Button>
                        </DialogClose>
                      </form>
                    </DialogContent>
                  </Dialog>
                </div>
              </AccordionContent>
            </AccordionItem>
            {/* Refer & Earn */}
            <AccordionItem value='item-3' className='rounded-md border! bg-transparent sm:min-w-md'>
              <AccordionTrigger className='items-center px-5'>
                <span className='flex items-center gap-2'>
                  {completed.has(2) ? (
                    <IconPlaceholder
                      lucide='CircleCheckIcon'
                      tabler='IconCircleCheck'
                      hugeicons='CheckmarkCircle02Icon'
                      phosphor='CheckCircleIcon'
                      remixicon='RiCheckboxCircleLine'
                      className='size-4 shrink-0'
                    />
                  ) : (
                    <IconPlaceholder
                      lucide='CircleDashedIcon'
                      tabler='IconCircleDashed'
                      hugeicons='DashedLineCircleIcon'
                      phosphor='CircleDashedIcon'
                      remixicon='RiCircleLine'
                      className='size-4 shrink-0'
                    />
                  )}
                  <span>Refer & Earn</span>
                </span>
              </AccordionTrigger>
              <AccordionContent className='px-5'>
                <div className='bg-muted flex flex-col items-center justify-center gap-2 rounded-md px-5 py-4'>
                  <IconPlaceholder
                    lucide='HandCoinsIcon'
                    tabler='IconCoins'
                    hugeicons='HandCoinsIcon'
                    phosphor='HandCoinsIcon'
                    remixicon='RiHandCoinLine'
                    className='size-6 shrink-0'
                  />
                  <p className='text-base font-medium'>Refer & Earn</p>
                  <p className='text-muted-foreground max-w-xs text-center text-sm'>
                    To get started, refer your colleagues and earn AI credits.
                  </p>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button size='sm' className='mt-5' disabled={!completed.has(1)}>
                        Refer
                      </Button>
                    </DialogTrigger>
                    <DialogContent className='sm:max-w-xl'>
                      <DialogHeader>
                        <DialogTitle className='text-xl'>Refers & Earn AI Credits</DialogTitle>
                        <DialogDescription className='text-base'>
                          Get 5 AI credits per successful referral sign up. Use AI credits to get AskFred insights,
                          custom meetings notes, automated soundbites etc.
                        </DialogDescription>
                      </DialogHeader>
                      <form className='flex flex-col gap-4 pt-4'>
                        <div className='grid grow gap-3'>
                          <Label htmlFor='email'>Refer by email</Label>
                          <Input
                            type='text'
                            id='email'
                            name='email'
                            placeholder='Emails, separated by comas or tab'
                            required
                          />
                        </div>
                        <div className='flex items-center gap-3'>
                          <Checkbox id='terms' />
                          <Label htmlFor='terms'>Refer 13 people from acme.com</Label>
                        </div>
                        <AvatarGroup>
                          {avatars.map((avatar, index) => (
                            <Avatar key={index}>
                              <AvatarImage src={avatar.src} alt={avatar.name} />
                              <AvatarFallback className='text-xs'>{avatar.fallback}</AvatarFallback>
                            </Avatar>
                          ))}
                          <AvatarGroupCount className='text-xs'>+10</AvatarGroupCount>
                        </AvatarGroup>
                        <div className='flex justify-end gap-2'>
                          <DialogClose asChild>
                            <Button variant='outline'>Cancel</Button>
                          </DialogClose>
                          <DialogClose asChild>
                            <Button type='button' onClick={() => handleComplete(2)}>
                              Refer
                            </Button>
                          </DialogClose>
                        </div>
                      </form>
                    </DialogContent>
                  </Dialog>
                </div>
              </AccordionContent>
            </AccordionItem>
            {/* Terms & Conditions */}
            <AccordionItem value='item-4' className='rounded-md border! bg-transparent sm:min-w-md'>
              <AccordionTrigger className='items-center px-5'>
                <span className='flex items-center gap-2'>
                  {completed.has(3) ? (
                    <IconPlaceholder
                      lucide='CircleCheckIcon'
                      tabler='IconCircleCheck'
                      hugeicons='CheckmarkCircle02Icon'
                      phosphor='CheckCircleIcon'
                      remixicon='RiCheckboxCircleLine'
                      className='size-4 shrink-0'
                    />
                  ) : (
                    <IconPlaceholder
                      lucide='CircleDashedIcon'
                      tabler='IconCircleDashed'
                      hugeicons='DashedLineCircleIcon'
                      phosphor='CircleDashedIcon'
                      remixicon='RiCircleLine'
                      className='size-4 shrink-0'
                    />
                  )}
                  <span>Terms & Conditions</span>
                </span>
              </AccordionTrigger>
              <AccordionContent className='px-5'>
                <div className='bg-muted flex flex-col items-center justify-center gap-2 rounded-md px-5 py-4'>
                  <IconPlaceholder
                    lucide='HandshakeIcon'
                    tabler='IconHeartHandshake'
                    hugeicons='Agreement02Icon'
                    phosphor='HandshakeIcon'
                    remixicon='RiServiceLine'
                    className='size-6 shrink-0'
                  />
                  <p className='text-base font-medium'>Terms & Conditions</p>
                  <p className='text-muted-foreground max-w-xs text-center text-sm'>
                    Please read and accept our terms and conditions to continue.
                  </p>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button size='sm' className='mt-5' disabled={!completed.has(2)}>
                        Terms & Conditions
                      </Button>
                    </DialogTrigger>
                    <DialogContent className='gap-0 p-0 sm:max-h-[min(600px,80vh)] sm:max-w-md'>
                      <DialogHeader className='contents space-y-0 text-left'>
                        <DialogTitle className='border-b px-6 py-4'>Terms and Condition</DialogTitle>
                      </DialogHeader>
                      <div className='text-muted-foreground px-6 py-4 text-sm'>
                        <ol className='flex list-decimal flex-col gap-2 pl-4'>
                          <li>
                            <strong className='text-primary'>Eligibility:</strong> You must be at least 18 years old to
                            use this service.
                          </li>
                          <li>
                            <strong className='text-primary'>Account Responsibility:</strong>You are responsible for
                            maintaining the confidentiality of your account and password.
                          </li>
                          <li>
                            <strong className='text-primary'>Usage:</strong>Do not misuse or attempt to disrupt the
                            service.
                          </li>
                          <li>
                            <strong className='text-primary'>Data Collection:</strong>We collect and use your data as
                            described in our Privacy Policy.
                          </li>
                          <li>
                            <strong className='text-primary'>Modifications:</strong>We reserve the right to update or
                            modify these terms at any time.
                          </li>
                          <li>
                            <strong className='text-primary'>Termination:</strong>YWe may suspend or terminate your
                            access if you violate these terms.
                          </li>
                        </ol>
                        <p className='mt-3'>
                          For full details, please read our complete{' '}
                          <a href='#' className='text-sky-600 hover:underline dark:text-sky-400'>
                            Terms & Conditions
                          </a>
                        </p>
                      </div>
                      <div className='flex justify-end gap-2 px-6 pb-4'>
                        <DialogClose asChild>
                          <Button variant='outline'>Cancel</Button>
                        </DialogClose>
                        <DialogClose asChild>
                          <Button type='button' onClick={() => handleComplete(3)}>
                            I Agree
                          </Button>
                        </DialogClose>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
          <div className='flex justify-end gap-2'>
            <Button variant='outline'>Cancel</Button>
            <Button type='submit'>Continue</Button>
          </div>
        </CardContent>
      </Card>

      <Card className='bg-muted shadow-none'>
        <CardHeader>
          <CardTitle>Need help?</CardTitle>
          <CardDescription>
            Connect with a member of our team at{' '}
            <Link href='mailto:support@company.com' className='text-primary hover:underline'>
              support@company.com
            </Link>
            .
          </CardDescription>
        </CardHeader>
      </Card>
    </div>
  )
}

export default OnboardingFeed
