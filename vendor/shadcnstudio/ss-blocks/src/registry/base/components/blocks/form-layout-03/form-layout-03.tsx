'use client'

import { useState } from 'react'

import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertTitle } from '@/components/ui/alert'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor
} from '@/components/ui/combobox'

// Workspace Plans Data
const workspacePlans = [
  {
    value: 'starter',
    id: 'plan-starter',
    icon: (
      <IconPlaceholder
        lucide='RocketIcon'
        tabler='IconRocket'
        hugeicons='Rocket01Icon'
        phosphor='RocketIcon'
        remixicon='RiRocketLine'
      />
    ),
    title: 'Starter',
    description: 'Up to 10,000 requests per day.',
    price: 'Free',
    features: ['Community support', '50 GB storage', 'Integrated application builder'],
    footnote: '80.5/10K requests after limit reach.'
  },
  {
    value: 'premium',
    id: 'plan-premium',
    icon: (
      <IconPlaceholder
        lucide='ZapIcon'
        tabler='IconBolt'
        hugeicons='FlashIcon'
        phosphor='LightningIcon'
        remixicon='RiFlashlightLine'
      />
    ),
    title: 'Premium',
    description: '500,000 requests per day.',
    price: '$900/month',
    features: [
      'Priority email & chat support',
      '500 GB storage',
      'Advanced analytics & reporting',
      'Custom integrations',
      'API access'
    ],
    footnote: 'No credit card required for registration.'
  },
  {
    value: 'enterprise',
    id: 'plan-enterprise',
    icon: (
      <IconPlaceholder
        lucide='PackageIcon'
        tabler='IconPackage'
        hugeicons='PackageIcon'
        phosphor='PackageIcon'
        remixicon='RiBox3Line'
      />
    ),
    title: 'Enterprise',
    description: 'Based on your specific needs',
    price: 'Custom',
    features: [
      'Dedicated account manager',
      'Unlimited storage',
      '24/7 phone & email support',
      'Custom SLA agreements',
      'On-premise deployment options',
      'Advanced security features'
    ],
    footnote: 'Contact sales for custom pricing.'
  }
]

// Support Tier Data
const supportTiers = [
  {
    value: 'basic',
    id: 'support-basic',
    icon: (
      <IconPlaceholder
        lucide='ClockIcon'
        tabler='IconClock'
        hugeicons='Clock01Icon'
        phosphor='ClockIcon'
        remixicon='RiTimeLine'
      />
    ),
    title: 'Basic Support',
    description: 'Email support within 48 hours',
    badge: 'Included'
  },
  {
    value: 'priority',
    id: 'support-priority',
    icon: (
      <IconPlaceholder
        lucide='ZapIcon'
        tabler='IconBolt'
        hugeicons='FlashIcon'
        phosphor='LightningIcon'
        remixicon='RiFlashlightLine'
      />
    ),
    title: 'Priority Support',
    description: '24-hour response time',
    badge: '+$49/mo'
  },
  {
    value: 'dedicated',
    id: 'support-dedicated',
    icon: (
      <IconPlaceholder
        lucide='ShieldCheckIcon'
        tabler='IconShieldCheck'
        hugeicons='ShieldCheck'
        phosphor='ShieldCheckIcon'
        remixicon='RiShieldKeyholeLine'
      />
    ),
    title: 'Dedicated Support',
    description: 'Dedicated account manager',
    badge: '+$199/mo'
  }
]

// Industries Data
const industries = [
  { value: 'technology', label: 'Technology' },
  { value: 'healthcare', label: 'Healthcare' },
  { value: 'finance', label: 'Finance' },
  { value: 'education', label: 'Education' },
  { value: 'retail', label: 'Retail' },
  { value: 'manufacturing', label: 'Manufacturing' },
  { value: 'consulting', label: 'Consulting' },
  { value: 'media', label: 'Media & Entertainment' },
  { value: 'real-estate', label: 'Real Estate' },
  { value: 'hospitality', label: 'Hospitality' }
]

const timezoneItems = [
  { label: 'Pacific Time (UTC-8)', value: 'utc-8' },
  { label: 'Eastern Time (UTC-5)', value: 'utc-5' },
  { label: 'UTC (GMT)', value: 'utc-0' },
  { label: 'Central European (UTC+1)', value: 'utc+1' },
  { label: 'Singapore (UTC+8)', value: 'utc+8' }
]

const languageItems = [
  { label: 'English', value: 'en' },
  { label: 'Spanish', value: 'es' },
  { label: 'French', value: 'fr' },
  { label: 'German', value: 'de' },
  { label: 'Chinese', value: 'zh' }
]

const FormSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().min(1, 'Email is required').email({ message: 'Please enter a valid email address.' }),
  company: z.string().min(1, 'Company name is required'),
  industries: z.array(z.string()).min(1, 'Please select at least one industry'),
  workspacePlan: z.string().min(1, 'Please select a workspace plan'),
  supportTier: z.string().min(1, 'Please select a support tier'),
  projectName: z.string().min(1, 'Project name is required'),
  timezone: z.string().min(1, 'Timezone is required'),
  language: z.string().min(1, 'Language is required'),
  additionalNotes: z.string().optional()
})

const FormLayout = () => {
  const [selectedPlan, setSelectedPlan] = useState('starter')
  const industriesAnchor = useComboboxAnchor()

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      company: '',
      industries: [],
      workspacePlan: 'starter',
      supportTier: 'basic',
      projectName: '',
      timezone: 'utc-5',
      language: 'en',
      additionalNotes: ''
    }
  })

  const onSubmit = (data: z.infer<typeof FormSchema>) => {
    console.log(data)
    toast.custom(() => (
      <Alert className='border-green-600 text-green-600 dark:border-green-400 dark:text-green-400 *:[svg]:row-span-1'>
        <IconPlaceholder
          lucide='CheckCheckIcon'
          tabler='IconChecks'
          hugeicons='TickDouble02Icon'
          phosphor='ChecksIcon'
          remixicon='RiCheckDoubleLine'
        />
        <AlertTitle>Account setup completed successfully! Welcome aboard!</AlertTitle>
      </Alert>
    ))

    form.reset()
    setSelectedPlan('starter')
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      {/* Section 1: Account Setup */}
      <div className='grid grid-cols-1 gap-10'>
        <div className='space-y-1'>
          <h2 className='text-xl font-semibold'>Account Setup</h2>
          <p className='text-muted-foreground'>Get started by creating your account with basic information.</p>
        </div>

        <div className='grid grid-cols-1 gap-6 sm:grid-cols-2'>
          <Controller
            control={form.control}
            name='firstName'
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid} className='gap-2'>
                <FieldLabel htmlFor={field.name}>First Name*</FieldLabel>
                <Input {...field} id={field.name} aria-invalid={fieldState.invalid} placeholder='Emma' />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
          <Controller
            control={form.control}
            name='lastName'
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid} className='gap-2'>
                <FieldLabel htmlFor={field.name}>Last Name*</FieldLabel>
                <Input {...field} id={field.name} aria-invalid={fieldState.invalid} placeholder='Crown' />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
          <Controller
            control={form.control}
            name='email'
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid} className='gap-2 sm:col-span-2'>
                <FieldLabel htmlFor={field.name}>Work Email*</FieldLabel>
                <Input
                  {...field}
                  id={field.name}
                  type='email'
                  aria-invalid={fieldState.invalid}
                  placeholder='emma@company.com'
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
          <Controller
            control={form.control}
            name='company'
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid} className='gap-2'>
                <FieldLabel htmlFor={field.name}>Company*</FieldLabel>
                <Input {...field} id={field.name} aria-invalid={fieldState.invalid} placeholder='Company, Inc.' />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
          <Controller
            control={form.control}
            name='industries'
            render={({ field, fieldState }) => {
              const selectedValues = field.value || []

              return (
                <Field data-invalid={fieldState.invalid} className='gap-2'>
                  <FieldLabel htmlFor={field.name}>Industry*</FieldLabel>
                  <Combobox
                    multiple
                    autoHighlight
                    id={field.name}
                    items={industries.map(i => i.value)}
                    value={selectedValues}
                    onValueChange={field.onChange}
                  >
                    <ComboboxChips ref={industriesAnchor}>
                      <ComboboxValue>
                        {(values: string[]) => (
                          <>
                            {values.map(val => {
                              const industry = industries.find(i => i.value === val)

                              return industry ? <ComboboxChip key={val}>{industry.label}</ComboboxChip> : null
                            })}
                            <ComboboxChipsInput placeholder={values.length === 0 ? 'Select industry' : ''} />
                          </>
                        )}
                      </ComboboxValue>
                    </ComboboxChips>
                    <ComboboxContent anchor={industriesAnchor}>
                      <ComboboxEmpty>No industry found.</ComboboxEmpty>
                      <ComboboxList>
                        {(val: string) => {
                          const industry = industries.find(i => i.value === val)

                          return (
                            <ComboboxItem key={val} value={val}>
                              {industry?.label ?? val}
                            </ComboboxItem>
                          )
                        }}
                      </ComboboxList>
                    </ComboboxContent>
                  </Combobox>
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )
            }}
          />
        </div>
      </div>

      <Separator className='my-10' />

      {/* Section 2: Select a Workspace Package */}
      <div className='grid grid-cols-1 gap-10'>
        <div className='space-y-1'>
          <h2 className='text-xl font-semibold'>Select a Workspace Package</h2>
          <p className='text-muted-foreground'>Choose the plan that best fits your needs and requirements.</p>
        </div>

        <div className='space-y-6'>
          <Controller
            control={form.control}
            name='workspacePlan'
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <RadioGroup
                  className='justify-items-center gap-6 sm:grid-cols-3'
                  value={field.value}
                  onValueChange={value => {
                    field.onChange(value)
                    setSelectedPlan(value)
                  }}
                >
                  {workspacePlans.map(plan => (
                    <div
                      key={plan.value}
                      className='border-input has-data-checked:border-primary/50 relative flex w-full flex-col items-center gap-3 rounded-md border p-4 shadow-xs outline-none'
                    >
                      <RadioGroupItem
                        value={plan.value}
                        id={plan.id}
                        className='order-1 size-5 [&_[data-slot=radio-group-indicator]>span]:size-2.5'
                        aria-describedby={`${plan.value}-description`}
                        aria-label={`plan-radio-${plan.value}`}
                      />
                      <div className='grid grow justify-items-center gap-3 *:[svg]:size-7.5 *:[svg]:stroke-1'>
                        {plan.icon}
                        <div className='text-center'>
                          <Label
                            htmlFor={plan.id}
                            className='mb-1 justify-center text-base after:absolute after:inset-0'
                          >
                            {plan.title}
                          </Label>
                          <p className='text-muted-foreground text-sm'>{plan.description}</p>
                          <p className='mt-2 font-medium'>{plan.price}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </RadioGroup>
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          {/* Dynamic Content Based on Selected Plan */}
          {workspacePlans.map(
            plan =>
              selectedPlan === plan.value && (
                <div key={plan.value} className='bg-muted/50 space-y-4 rounded-lg border p-6 duration-300'>
                  <h3 className='font-medium'>{plan.title} Plan Includes:</h3>
                  <ul className='text-muted-foreground space-y-2 text-sm'>
                    {plan.features.map((feature, index) => (
                      <li key={index} className='flex items-center gap-2'>
                        <IconPlaceholder
                          lucide='CheckIcon'
                          tabler='IconCheck'
                          hugeicons='Tick02Icon'
                          phosphor='CheckIcon'
                          remixicon='RiCheckLine'
                          className='size-4'
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )
          )}
        </div>
      </div>

      <Separator className='my-10' />

      {/* Section 3: Support & Preferences */}
      <div className='grid grid-cols-1 gap-10'>
        <div className='space-y-1'>
          <h2 className='text-xl font-semibold'>Support & Preferences</h2>
          <p className='text-muted-foreground'>Choose your support level and configure additional preferences.</p>
        </div>

        <div className='space-y-6'>
          {/* Support Tier Selection */}
          <Controller
            control={form.control}
            name='supportTier'
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <RadioGroup
                  className='grid-cols-1 justify-items-center gap-6 sm:grid-cols-3'
                  value={field.value}
                  onValueChange={field.onChange}
                >
                  {supportTiers.map(tier => (
                    <div
                      key={tier.value}
                      className='border-input has-data-checked:border-primary/50 relative flex w-full flex-col items-center gap-3 rounded-md border p-4 shadow-xs outline-none'
                    >
                      <RadioGroupItem
                        value={tier.value}
                        id={tier.id}
                        className='order-1 size-5 [&_[data-slot=radio-group-indicator]>span]:size-2.5'
                        aria-describedby={`${tier.value}-description`}
                        aria-label={`tier-radio-${tier.value}`}
                      />
                      <div className='grid grow justify-items-center gap-3 *:[svg]:size-7.5 *:[svg]:stroke-1'>
                        {tier.icon}
                        <div className='text-center'>
                          <Label
                            htmlFor={tier.id}
                            className='mb-1 justify-center text-base after:absolute after:inset-0'
                          >
                            {tier.title}
                          </Label>
                          <p className='text-muted-foreground text-sm'>{tier.description}</p>
                          <p className='mt-2 font-medium'>{tier.badge}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </RadioGroup>
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          {/* Additional Preferences */}
          <div className='grid grid-cols-1 gap-6 sm:grid-cols-2'>
            <Controller
              control={form.control}
              name='projectName'
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className='gap-2 sm:col-span-2'>
                  <FieldLabel htmlFor={field.name} className='leading-none'>
                    Primary Project Name*
                  </FieldLabel>
                  <Input
                    {...field}
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    placeholder='My Awesome Project'
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name='timezone'
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className='gap-2'>
                  <FieldLabel htmlFor={field.name} className='leading-none'>
                    Timezone
                  </FieldLabel>
                  <Select onValueChange={field.onChange} value={field.value} items={timezoneItems}>
                    <SelectTrigger className='w-full'>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {timezoneItems.map(item => (
                          <SelectItem key={item.value} value={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name='language'
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className='gap-2'>
                  <FieldLabel htmlFor={field.name} className='leading-none'>
                    Preferred Language
                  </FieldLabel>
                  <Select onValueChange={field.onChange} value={field.value} items={languageItems}>
                    <SelectTrigger className='w-full'>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {languageItems.map(item => (
                          <SelectItem key={item.value} value={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name='additionalNotes'
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className='gap-2 sm:col-span-2'>
                  <FieldLabel htmlFor={field.name} className='leading-none'>
                    Additional Notes (Optional)
                  </FieldLabel>
                  <Textarea
                    {...field}
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    placeholder='Any special requirements or preferences...'
                    rows={2}
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
          </div>
        </div>
      </div>

      <Separator className='my-10' />

      <div className='flex flex-col-reverse gap-3 sm:flex-row sm:justify-end'>
        <Button type='button' variant='outline' className='w-full sm:w-auto'>
          Go back
        </Button>
        <Button type='submit' className='w-full sm:w-auto'>
          Apply
        </Button>
      </div>
    </form>
  )
}

export default FormLayout
