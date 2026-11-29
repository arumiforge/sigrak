import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

const PersonalDetails = ({ setActiveAccordionItem }: { setActiveAccordionItem: (value: string) => void }) => {
  return (
    <form onSubmit={e => e.preventDefault()}>
      <div className='grid grid-cols-1 gap-x-5 gap-y-6 sm:max-md:grid-cols-2 lg:grid-cols-2'>
        <div className='space-y-3.5'>
          <Label htmlFor='firstName' className='leading-5'>
            First Name
          </Label>
          <Input type='text' placeholder='First Name' id='firstName' className='input-lg' />
        </div>

        <div className='space-y-3.5'>
          <Label htmlFor='lastName' className='leading-5'>
            Last Name
          </Label>
          <Input type='text' placeholder='Last Name' id='lastName' className='input-lg' />
        </div>

        <div className='space-y-3.5'>
          <Label htmlFor='email' className='leading-5'>
            Email Address
          </Label>
          <Input type='email' placeholder='Email address' id='email' className='input-lg' />
        </div>

        <div className='space-y-3.5'>
          <Label htmlFor='phone' className='leading-5'>
            Phone
          </Label>
          <Input type='tel' placeholder='Phone' id='phone' className='input-lg' />
        </div>

        <div className='space-y-3.5 sm:max-md:col-span-2 lg:col-span-2'>
          <Label htmlFor='address' className='leading-5'>
            Mailing Address
          </Label>
          <Input type='text' placeholder='Mailing Address' id='address' className='input-lg' />
        </div>

        <div className='space-y-3.5'>
          <Label htmlFor='city' className='leading-5'>
            City
          </Label>
          <Input type='text' placeholder='City' id='city' className='input-lg' />
        </div>

        <div className='space-y-3.5'>
          <Label htmlFor='postCode' className='leading-5'>
            Post Code
          </Label>
          <Input type='text' placeholder='Post Code' id='postCode' className='input-lg' />
        </div>

        <div className='space-y-3.5'>
          <Label htmlFor='country' className='leading-5'>
            Country
          </Label>
          <Input type='text' placeholder='Country' id='country' className='input-lg' />
        </div>

        <div>
          <Label htmlFor='region' className='mb-3.5 leading-5'>
            Region/State
          </Label>
          <Select>
            <SelectTrigger className='input-lg w-full'>
              <SelectValue placeholder='Select a state' />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='california'>California</SelectItem>
              <SelectItem value='new-york'>New York</SelectItem>
              <SelectItem value='texas'>Texas</SelectItem>
              <SelectItem value='florida'>Florida</SelectItem>
              <SelectItem value='illinois'>Illinois</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Button type='submit' size='lg' onClick={() => setActiveAccordionItem('item-2')}>
            Next Step
          </Button>
        </div>
      </div>
    </form>
  )
}

export default PersonalDetails
