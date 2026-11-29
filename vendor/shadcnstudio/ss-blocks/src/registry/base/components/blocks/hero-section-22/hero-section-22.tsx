import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { MotionPreset } from '@/components/ui/motion-preset'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'

const hospitalItems = [
  { label: 'Select a hospital', value: null },
  { label: 'RSKM', value: 'rskm' },
  { label: 'Sunrise Medical', value: 'sunrise' },
  { label: 'Hope Valley', value: 'hopeValley' },
  { label: 'Grace Memorial', value: 'grace' },
  { label: "St. Mary's", value: 'stMarys' },
  { label: 'RPMS Medical', value: 'greenwood' }
]

const specialistItems = [
  { label: 'Select a specialist', value: null },
  { label: 'Cardiologist', value: 'cardiologist' },
  { label: 'Neurologist', value: 'neurologist' },
  { label: 'Orthopedic', value: 'orthopedic' },
  { label: 'Pediatrician', value: 'pediatrician' },
  { label: 'Dermatologist', value: 'dermatologist' }
]

const doctorItems = [
  { label: 'Select a doctor', value: null },
  { label: 'Dr. John Smith', value: 'johnSmith' },
  { label: 'Dr. Sarah Johnson', value: 'sarahJohnson' },
  { label: 'Dr. James Lee', value: 'jamesLee' },
  { label: 'Dr. Emily White', value: 'emilyWhite' },
  { label: 'Dr. Michael Brown', value: 'michaelBrown' },
  { label: 'Dr. Olivia Davis', value: 'oliviaDavis' }
]

const HeroSection = () => {
  return (
    <section className='flex-1 overflow-hidden'>
      <div className='mx-auto flex h-full max-w-7xl flex-col gap-12 p-4 sm:p-6 lg:p-8'>
        <div className='relative grid gap-8 sm:gap-16 lg:grid-cols-2 lg:gap-24'>
          <div className='flex flex-col justify-center gap-5'>
            <MotionPreset fade slide={{ offset: 50 }} blur transition={{ duration: 0.5 }} delay={0.1}>
              <Badge variant='outline' className='h-auto text-sm'>
                24/7 Emergency Support
              </Badge>
            </MotionPreset>
            <MotionPreset fade slide={{ offset: 50 }} blur transition={{ duration: 0.5 }} delay={0.3}>
              <h1 className='max-w-3xl text-3xl leading-[1.29167] font-bold sm:text-4xl lg:text-5xl'>
                Helping You Heal, Thrive & Live Better
              </h1>
            </MotionPreset>
            <MotionPreset fade slide={{ offset: 50 }} blur transition={{ duration: 0.5 }} delay={0.5}>
              <p className='text-muted-foreground'>
                Your health deserves the best care. At our hospital, we bring together world-class doctors, modern
                technology, and compassionate service to offer you a seamless healthcare experience. Whether you need a
                specialist consultation, a diagnostic test, or ongoing treatment, booking your appointment is just a
                click away. Start your journey to better health with the right support, right when you need it.
              </p>
            </MotionPreset>
          </div>
          <div className='group relative flex h-full shrink-0 items-center justify-center overflow-hidden'>
            <MotionPreset
              component='div'
              fade
              zoom
              blur
              transition={{ duration: 0.5 }}
              delay={0.5}
              className='bg-primary shadow-inset absolute inset-x-0 bottom-0 h-1/2 w-full shrink-0 rounded-[36px] shadow-white dark:bg-white'
            ></MotionPreset>
            <MotionPreset
              fade
              slide={{ direction: 'down', offset: 100 }}
              blur
              transition={{ duration: 0.9 }}
              delay={1}
              className='relative -bottom-[8%] max-lg:max-w-3/4'
            >
              <img
                src='https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/hero/image-54.png'
                alt='girl light'
                className='w-full transition-transform duration-500 group-hover:-translate-y-2 group-hover:scale-105'
              />
            </MotionPreset>
          </div>
        </div>
        <MotionPreset
          fade
          blur
          slide
          transition={{ duration: 0.5 }}
          delay={1}
          className='overflow-hidden rounded-md max-xl:grid md:grid-cols-2 xl:flex'
        >
          <div className='flex flex-1 items-center gap-6 border p-6 max-md:rounded-t-md md:max-xl:rounded-tl-md xl:rounded-l-md'>
            <Avatar className='size-11.5 after:border-0'>
              <AvatarFallback className='bg-primary/10 rounded-md'>
                <IconPlaceholder
                  lucide='HospitalIcon'
                  tabler='IconBuildingHospital'
                  hugeicons='Hospital02Icon'
                  phosphor='HospitalIcon'
                  remixicon='RiHospitalLine'
                  className='text-primary size-7'
                />
              </AvatarFallback>
            </Avatar>
            <div className='relative w-full flex-1'>
              <Label
                htmlFor='hospital'
                className='text-muted-foreground absolute text-lg leading-(--text-lg--line-height) font-normal'
              >
                Hospital
              </Label>
              <Select items={hospitalItems} defaultValue='rskm'>
                <SelectTrigger
                  id='hospital'
                  className='text-primary! [&_svg]:text-primary! h-14! w-full border-none bg-transparent! p-0 pt-6 text-lg font-semibold shadow-none focus-visible:border-none focus-visible:ring-0 data-[size=default]:h-12 [&_svg]:absolute [&_svg]:top-1/2 [&_svg]:right-0 [&_svg]:size-6.5 [&_svg]:-translate-y-1/2'
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {hospitalItems.map(item => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className='flex flex-1 items-center gap-6 border p-6 md:max-xl:rounded-tr-md'>
            <Avatar className='size-11.5 after:border-0'>
              <AvatarFallback className='bg-primary/10 rounded-md'>
                <IconPlaceholder
                  lucide='BriefcaseMedicalIcon'
                  tabler='IconFirstAidKit'
                  hugeicons='FirstAidKitIcon'
                  phosphor='FirstAidKitIcon'
                  remixicon='RiFirstAidKitLine'
                  className='text-primary size-7'
                />
              </AvatarFallback>
            </Avatar>
            <div className='relative w-full flex-1'>
              <Label
                htmlFor='specialist'
                className='text-muted-foreground absolute text-lg leading-(--text-lg--line-height) font-normal'
              >
                Specialist
              </Label>
              <Select items={specialistItems} defaultValue='cardiologist'>
                <SelectTrigger
                  id='specialist'
                  className='text-primary! [&_svg]:text-primary! h-14! w-full border-none bg-transparent! p-0 pt-6 text-lg font-semibold shadow-none focus-visible:border-none focus-visible:ring-0 data-[size=default]:h-12 [&_svg]:absolute [&_svg]:top-1/2 [&_svg]:right-0 [&_svg]:size-6.5 [&_svg]:-translate-y-1/2 [&_svg]:opacity-100'
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className='text-primary'>
                  <SelectGroup>
                    {specialistItems.map(item => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className='flex flex-1 items-center gap-6 border p-6 md:max-xl:rounded-bl-md'>
            <Avatar className='size-11.5 after:border-0'>
              <AvatarFallback className='bg-primary/10 rounded-md'>
                <IconPlaceholder
                  lucide='UserIcon'
                  tabler='IconUser'
                  hugeicons='User02Icon'
                  phosphor='UserIcon'
                  remixicon='RiUserLine'
                  className='text-primary size-7'
                />
              </AvatarFallback>
            </Avatar>
            <div className='relative w-full flex-1'>
              <Label
                htmlFor='doctor'
                className='text-muted-foreground absolute text-lg leading-(--text-lg--line-height) font-normal'
              >
                Doctor
              </Label>
              <Select items={doctorItems} defaultValue='johnSmith'>
                <SelectTrigger
                  id='doctor'
                  className='text-primary! [&_svg]:text-primary! h-14! w-full border-none bg-transparent! p-0 pt-6 text-lg font-semibold shadow-none focus-visible:border-none focus-visible:ring-0 data-[size=default]:h-12 [&_svg]:absolute [&_svg]:top-1/2 [&_svg]:right-0 [&_svg]:size-6.5 [&_svg]:-translate-y-1/2'
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className='text-primary'>
                  <SelectGroup>
                    {doctorItems.map(item => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className='max-xl:flex-1 xl:w-44'>
            <Button className='group size-full rounded-none bg-clip-border active:not-aria-[haspopup]:translate-y-0 max-md:h-22'>
              <IconPlaceholder
                lucide='SearchIcon'
                tabler='IconSearch'
                hugeicons='SearchIcon'
                phosphor='MagnifyingGlassIcon'
                remixicon='RiSearchLine'
                className='size-7.5 group-hover:scale-110'
              />
            </Button>
          </div>
        </MotionPreset>
      </div>
    </section>
  )
}

export default HeroSection
