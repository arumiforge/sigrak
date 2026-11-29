// Component Imports
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Marquee } from '@/components/ui/marquee'
import { Separator } from '@/components/ui/separator'

import Logo from '@/components/shadcn-studio/logo'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import RegisterForm from '@/components/shadcn-studio/blocks/register-13/register-form'

// Util Imports
import { cn } from '@/lib/utils'

const testimonials = [
  {
    quote:
      'Passkeys and SSO worked on day one. Our security team was thrilled, and our developers never had to touch a single line of auth code. It simply works.',
    name: 'Daniel Rivera',
    role: 'CTO · Northgate',
    initials: 'DR',
    avatar: 74
  },
  {
    quote:
      'We stopped worrying about auth and went back to shipping features. Sign-in just works now, and our support tickets about login dropped within weeks.',
    name: 'Priya Nair',
    role: 'Lead · Kiteworks',
    initials: 'PN',
    avatar: 87
  },
  {
    quote:
      'Setup was thoughtful from the very start. We had the new login flow live in a single afternoon, and our whole team picked it up instantly without any training.',
    name: 'Emma Wilson',
    role: 'Designer · Flow',
    initials: 'EW',
    avatar: 76
  },
  {
    quote:
      'The smoothest sign-in experience our customers have ever had. It feels fast, polished and consistent on every device, and the feedback we get has been great.',
    name: 'Marcus Lee',
    role: 'Founder · Orbitly',
    initials: 'ML',
    avatar: 77
  },
  {
    quote:
      'Rolling out MFA across 400 people took an afternoon, not a quarter. The admin controls are clear, and onboarding new teammates is now simple and stress free.',
    name: 'Sofia Garcia',
    role: 'IT Manager · Basil',
    initials: 'SG',
    avatar: 92
  },
  {
    quote:
      'Audit logs and session controls finally made compliance painless for us. Our last security review was the easiest one we have ever had to prepare for.',
    name: 'Aarav Sharma',
    role: 'CISO · Lumen',
    initials: 'AS',
    avatar: 79
  }
]

const logos = [
  { src: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/amazon-logo-bw.png', alt: 'Amazon' },
  { src: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/google-logo-bw.png', alt: 'Google' },
  { src: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/microsoft-logo-bw.png', alt: 'Microsoft' },
  { src: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/hubspot-logo-bw.png', alt: 'HubSpot' },
  { src: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/walmart-logo-bw.png', alt: 'Walmart' },
  { src: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/paypal-logo-bw.png', alt: 'PayPal' }
]

const corners = [
  'top-0 left-0 rounded-tl-md border-t-2 border-l-2',
  'top-0 right-0 rounded-tr-md border-t-2 border-r-2',
  'bottom-0 left-0 rounded-bl-md border-b-2 border-l-2',
  'right-0 bottom-0 rounded-br-md border-r-2 border-b-2'
]

const Register = () => {
  return (
    <div className='bg-background grid min-h-dvh overflow-hidden lg:grid-cols-[0.7fr_1fr]'>
      <section className='bg-muted/30 relative isolate hidden flex-col gap-8 overflow-hidden border-r p-8 lg:flex xl:px-12'>
        <div
          aria-hidden
          className='pointer-events-none absolute inset-0 -z-1 bg-[radial-gradient(color-mix(in_oklab,var(--foreground)_10%,transparent)_1px,transparent_1px)] bg-size-[1.25rem_1.25rem]'
        />
        <a href='#' className='w-fit'>
          <Logo />
        </a>

        <div className='flex flex-1 flex-col justify-center gap-6'>
          <div className='flex flex-col items-start gap-3'>
            <Badge variant='outline'>What teams say</Badge>
            <h2 className='text-2xl font-semibold tracking-tight'>Loved by teams who ship fast</h2>
            <div className='flex items-center gap-2'>
              <div className='flex items-center gap-0.5 text-amber-600 dark:text-amber-400' aria-hidden>
                {Array.from({ length: 5 }, (_, index) => (
                  <IconPlaceholder
                    key={index}
                    lucide='StarIcon'
                    tabler='IconStar'
                    hugeicons='StarIcon'
                    phosphor='StarIcon'
                    remixicon='RiStarFill'
                    className='size-4 fill-current'
                  />
                ))}
              </div>
              <p className='text-muted-foreground text-sm'>
                <span className='text-foreground font-semibold'>4.9/5</span> from 2,000+ reviews
              </p>
            </div>
          </div>

          <Marquee
            duration={45}
            gap={1}
            pauseOnHover
            className='-mx-8 mask-[linear-gradient(to_right,transparent,black_8%,black_92%,transparent)] px-0 py-1 xl:-mx-12'
          >
            {testimonials.map(({ quote, name, role, initials, avatar }) => (
              <Card key={name} className='min-h-64 w-72 shrink-0 justify-between'>
                <CardContent className='flex-1'>
                  <blockquote>&ldquo;{quote}&rdquo;</blockquote>
                </CardContent>
                <CardFooter className='justify-between gap-3'>
                  <div className='flex min-w-0 flex-col'>
                    <span className='text-sm font-semibold'>{name}</span>
                    <span className='text-muted-foreground truncate text-xs'>{role}</span>
                  </div>
                  <Avatar className='size-10 shrink-0'>
                    <AvatarImage
                      src={`https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-${avatar}.png?width=80&format=auto`}
                      alt={name}
                      loading='lazy'
                    />
                    <AvatarFallback className='text-xs'>{initials}</AvatarFallback>
                  </Avatar>
                </CardFooter>
              </Card>
            ))}
          </Marquee>
        </div>

        <div className='flex flex-col gap-6'>
          <div className='flex items-center gap-4'>
            <Separator className='flex-1' />
            <p className='text-sm font-medium text-nowrap'>Trusted by growing businesses</p>
            <Separator className='flex-1' />
          </div>
          <ul className='grid grid-cols-3 place-items-center gap-y-6'>
            {logos.map(({ src, alt }) => (
              <li key={alt}>
                <img src={src} alt={alt} className='max-h-6 w-auto max-w-full object-contain opacity-70 dark:invert' />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className='flex flex-col items-center justify-center gap-8 px-4 py-8 sm:px-8'>
        <a href='#' className='w-fit lg:hidden'>
          <Logo />
        </a>

        <div className='relative w-full max-w-md p-4 sm:p-5'>
          {corners.map(position => (
            <span
              key={position}
              aria-hidden
              className={cn('border-foreground pointer-events-none absolute size-7', position)}
            />
          ))}

          <Card>
            <CardHeader>
              <CardTitle className='text-center text-xl'>Create your account</CardTitle>
              <CardDescription className='text-center'>
                Join thousands of teams building with Shadcn Studio.
              </CardDescription>
            </CardHeader>

            <CardContent className='flex flex-col gap-6'>
              <div className='grid grid-cols-2 gap-3'>
                <Button variant='outline' type='button'>
                  <img
                    src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/google-icon.png'
                    alt=''
                    aria-hidden
                    className='size-4'
                  />
                  Google
                </Button>
                <Button variant='outline' type='button'>
                  <img
                    src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/github-icon.png'
                    alt=''
                    aria-hidden
                    className='size-4 dark:invert'
                  />
                  GitHub
                </Button>
              </div>

              <div className='flex items-center gap-3'>
                <Separator className='flex-1' />
                <span className='text-muted-foreground shrink-0 text-xs'>Or continue with</span>
                <Separator className='flex-1' />
              </div>

              <RegisterForm />
            </CardContent>

            <CardFooter className='justify-center'>
              <p className='text-muted-foreground text-center text-sm'>
                Already have an account?{' '}
                <a href='#' className='text-foreground font-semibold underline underline-offset-4'>
                  Sign in
                </a>
              </p>
            </CardFooter>
          </Card>
        </div>
      </section>
    </div>
  )
}

export default Register
