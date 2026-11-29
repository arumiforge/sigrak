'use client'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectGroup, SelectItem } from '@/components/ui/select'

const PersonalInfoStep = () => {
  return (
    <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
      <div className='flex flex-col items-start gap-2'>
        <Label htmlFor='multi-step-personal-info-first-name' className='leading-5'>
          Full Name*
        </Label>
        <Input id='multi-step-personal-info-first-name' placeholder='Type your name' className='h-8' required />
      </div>
      <div className='flex flex-col items-start gap-2'>
        <Label htmlFor='multi-step-personal-info-mobile' className='leading-5'>
          Mobile*
        </Label>
        <Input id='multi-step-personal-info-mobile' placeholder='Type your number' className='h-8' required />
      </div>
      <div className='flex flex-col items-start gap-2 sm:col-span-2'>
        <Label htmlFor='multi-step-personal-info-address' className='leading-5'>
          Address*
        </Label>
        <Input id='multi-step-personal-info-address' placeholder='Type your address' className='h-8' required />
      </div>
      <div className='flex w-full flex-col items-start gap-2 [&>:not(label)]:w-full'>
        <Label htmlFor='select-city' className='leading-5'>
          City*
        </Label>
        <Select>
          <SelectTrigger id='select-city' className='h-8 w-full'>
            <SelectValue placeholder='Select a city' />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value='mumbai'>Mumbai</SelectItem>
              <SelectItem value='ahmedabad'>Ahmedabad</SelectItem>
              <SelectItem value='kolkata'>Kolkata</SelectItem>
              <SelectItem value='chennai'>Chennai</SelectItem>
              <SelectItem value='pune'>Pune</SelectItem>
              <SelectItem value='jaipur'>Jaipur</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
      <div className='flex w-full flex-col items-start gap-2 [&>:not(label)]:w-full'>
        <Label htmlFor='select-state' className='leading-5'>
          State*
        </Label>
        <Select>
          <SelectTrigger id='select-state' className='h-8 w-full'>
            <SelectValue placeholder='Select a state' />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value='assam'>Assam</SelectItem>
              <SelectItem value='karnataka'>Karnataka</SelectItem>
              <SelectItem value='rajasthan'>Rajasthan</SelectItem>
              <SelectItem value='bihar'>Bihar</SelectItem>
              <SelectItem value='uttar Pradesh'>Uttar Pradesh</SelectItem>
              <SelectItem value='haryana'>Haryana</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
      <div className='mb-3 flex flex-col items-start gap-2 sm:col-span-2'>
        <Label htmlFor='landmark' className='leading-5'>
          Landmark*
        </Label>
        <Input id='landmark' placeholder='Area/ Landmark' required className='h-8' />
      </div>
    </div>
  )
}

export default PersonalInfoStep
