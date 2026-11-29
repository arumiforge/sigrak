'use client'

import React, { useId, useState } from 'react'

import Cards from 'react-19-credit-card'

import { usePaymentInputs } from 'react-payment-inputs'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Button } from '@/components/ui/button'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { CometCard } from '@/components/ui/comet-card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

import 'react-19-credit-card/dist/es/index.css'

export type TabItem = {
  name: string
  value: string
}

export type RadioGroupItem = {
  image: string
  name: string
  email: string
}

export type PaymentMethodProps = {
  className?: string
  tabs: TabItem[]
  radioGroupData: RadioGroupItem[]
  defaultTab?: string
}

const PaymentMethod = ({ tabs, radioGroupData }: PaymentMethodProps) => {
  const [state, setState] = useState({
    number: '',
    expiry: '',
    cvc: '',
    name: '',
    focus: ''
  })

  const handleInputChange = (evt: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = evt.target

    // Ensure CVC is limited to 3 characters
    if (name === 'cvc' && value.length > 3) {
      return
    }

    // Ensure Card Number is limited to 16 characters
    if (name === 'number' && value.length > 16) {
      return
    }

    setState(prev => ({ ...prev, [name]: value }))
  }

  const handleInputFocus = (evt: React.FocusEvent<HTMLInputElement>) => {
    const { name } = evt.target

    if (name === 'cvc') {
      setState(prev => ({ ...prev, focus: name })) // Keep focus on CVV when focused
    } else {
      setState(prev => ({ ...prev, focus: name }))
    }
  }

  const handleInputBlur = (evt: React.FocusEvent<HTMLInputElement>) => {
    const { name } = evt.target

    if (name === 'cvc') {
      setState(prev => ({ ...prev, focus: '' })) // Reset focus when leaving CVV
    }
  }

  const handleReset = () => {
    setState({
      number: '',
      expiry: '',
      cvc: '',
      name: '',
      focus: ''
    })
  }

  const { getCardNumberProps, getExpiryDateProps, getCVCProps } = usePaymentInputs()

  // Transform expiry for Cards component - remove spaces and ensure MM/YY format
  const getFormattedExpiry = (expiry: string) => {
    const cleanExpiry = expiry.replace(/\s/g, '') // Remove spaces

    return cleanExpiry
  }

  const id = useId()

  return (
    <Card className='mx-auto w-full max-w-120'>
      <CardContent>
        {/* Credit card */}
        <div className='sm:bg-muted mb-4 flex items-center justify-center rounded-md sm:min-h-78'>
          <CometCard rotateDepth={13} translateDepth={5}>
            <Cards
              number={state.number}
              expiry={getFormattedExpiry(state.expiry)}
              cvc={state.cvc}
              name={state.name}
              focused={state.focus as 'name' | 'number' | 'expiry' | 'cvc' | undefined}
            />
          </CometCard>
        </div>
        <p className='mb-3.5 text-lg font-medium'>Update Payment Method</p>
        <Tabs defaultValue='credit' className='flex-1 justify-between gap-6'>
          <TabsList className='w-full group-data-[orientation=horizontal]/tabs:h-9.5'>
            {tabs.map(({ name, value }) => (
              <TabsTrigger key={value} value={value} className='flex items-center gap-1 rounded-lg px-3'>
                <span>{name}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value='credit' className='flex flex-col justify-evenly gap-6'>
            <form className='space-y-6' onSubmit={e => e.preventDefault()}>
              <div className='grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2'>
                <div className='sm:col-span-2'>
                  <Label htmlFor='username' className='mb-2 leading-5'>
                    Full Name (Displayed on Card)*
                  </Label>
                  <Input
                    id='username'
                    type='text'
                    name='name'
                    placeholder='John Doe'
                    value={state.name}
                    onChange={handleInputChange}
                    onFocus={handleInputFocus}
                    onBlur={handleInputBlur}
                    required
                    className='input-lg'
                  />
                </div>

                <div className='col-span-1 sm:col-span-2'>
                  <Label htmlFor='card-number' className='mb-2 leading-5'>
                    Card Number*
                  </Label>
                  <Input
                    {...getCardNumberProps()}
                    id='card-number'
                    name='number'
                    value={state.number}
                    placeholder='xxxx-xxxx-xxxx-xxxx'
                    onChange={handleInputChange}
                    onFocus={handleInputFocus}
                    onBlur={handleInputBlur}
                    required
                    className='input-lg'
                  />
                </div>

                <div className='col-span-1'>
                  <Label htmlFor='expiry-date' className='mb-2 leading-5'>
                    Card Expiration*
                  </Label>
                  <div className='relative'>
                    <div className='text-muted-foreground pointer-events-none absolute inset-y-0 left-0 flex items-center justify-center pl-3 peer-disabled:opacity-50'>
                      <IconPlaceholder
                        lucide='CalendarIcon'
                        tabler='IconCalendar'
                        hugeicons='Calendar04Icon'
                        phosphor='CalendarBlankIcon'
                        remixicon='RiCalendarLine'
                        className='size-4'
                      />
                      <span className='sr-only'>Card Expiration</span>
                    </div>
                    <Input
                      {...getExpiryDateProps({ onChange: handleInputChange, onFocus: handleInputFocus })}
                      id='expiry-date'
                      name='expiry'
                      value={state.expiry}
                      placeholder='--/--'
                      className='peer input-lg pl-9'
                      required
                    />
                  </div>
                </div>

                <div className='col-span-1'>
                  <Label htmlFor='cvc' className='mb-2 leading-5'>
                    CVV*
                  </Label>
                  <div className='relative'>
                    <div className='text-muted-foreground pointer-events-none absolute inset-y-0 left-0 flex items-center justify-center pl-3 peer-disabled:opacity-50'>
                      <IconPlaceholder
                        lucide='CalendarIcon'
                        tabler='IconCalendar'
                        hugeicons='Calendar04Icon'
                        phosphor='CalendarBlankIcon'
                        remixicon='RiCalendarLine'
                        className='size-4'
                      />
                      <span className='sr-only'>Card Expiration</span>
                    </div>
                    <Input
                      {...getCVCProps()}
                      id='cvc'
                      name='cvc'
                      placeholder='•••'
                      value={state.cvc}
                      onChange={handleInputChange}
                      onFocus={handleInputFocus}
                      onBlur={handleInputBlur}
                      className='peer input-lg pl-9'
                      required
                    />
                  </div>
                </div>
              </div>
              <div className='flex gap-6'>
                <Button type='submit' className='flex-1 text-sm' size='lg'>
                  Save Details
                </Button>
                <Button type='button' onClick={handleReset} className='flex-1 text-sm' variant='secondary' size='lg'>
                  Cancel
                </Button>
              </div>
            </form>
          </TabsContent>

          <TabsContent value='paypal' className='flex flex-col justify-evenly gap-6'>
            <form className='space-y-6' onSubmit={e => e.preventDefault()}>
              <RadioGroup className='w-full gap-3' defaultValue='1'>
                {radioGroupData.map((item, index) => (
                  <div
                    key={index}
                    className='border-input has-data-checked:border-primary/50 relative flex w-full items-center gap-2 rounded-lg border p-3 outline-none'
                  >
                    <div className='flex grow gap-3'>
                      <Avatar className='mt-1 size-5.5'>
                        <AvatarImage src={item.image} alt={item.name} />
                        <AvatarFallback className='text-xs'>
                          {item.name
                            .split(' ')
                            .map(n => n[0])
                            .join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <Label
                          htmlFor={`${id}-${index + 1}`}
                          className='text-foreground mb-1 text-base font-medium after:absolute after:inset-0'
                        >
                          {item.name}
                        </Label>
                        <p className='text-muted-foreground text-xs'>{item.email}</p>
                      </div>
                    </div>
                    <RadioGroupItem
                      value={String(index + 1)}
                      id={`${id}-${index + 1}`}
                      aria-label={`select-${item.name}`}
                      aria-describedby={`${id}-${index + 1}-description`}
                      className='size-4 after:absolute after:inset-0 [&_svg]:size-2.5'
                    />
                  </div>
                ))}
              </RadioGroup>

              <div className='flex items-center gap-2'>
                <Separator className='flex-1' />
                <span className='text-muted-foreground text-base font-medium'>or</span>
                <Separator className='flex-1' />
              </div>

              <Button type='submit' className='w-full text-sm' size='lg' render={<a href='#' />} nativeButton={false}>
                Add Paypal Account
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}

export default PaymentMethod
