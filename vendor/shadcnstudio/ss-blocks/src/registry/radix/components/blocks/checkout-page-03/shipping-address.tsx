import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

const ShippingAdress = ({ setActiveAccordionItem }: { setActiveAccordionItem: (value: string) => void }) => {
  return (
    <form onSubmit={e => e.preventDefault()}>
      <div className='grid grid-cols-1 gap-x-5 gap-y-6 sm:max-md:grid-cols-2 lg:grid-cols-2'>
        <div className='col-span-full flex items-start gap-3 lg:items-center'>
          <Checkbox id='same-as-billing-address' className='size-4 max-lg:mt-1 lg:size-6' />
          <Label htmlFor='same-as-billing-address' className='leading-5'>
            Shipping address is the same as my billing address
          </Label>
        </div>

        <div className='space-y-3.5'>
          <Label htmlFor='firstNameShipping' className='leading-5'>
            First Name
          </Label>
          <Input type='text' placeholder='First Name' id='firstNameShipping' className='input-lg' />
        </div>

        <div className='space-y-3.5'>
          <Label htmlFor='lastNameShipping' className='leading-5'>
            Last Name
          </Label>
          <Input type='text' placeholder='Last Name' id='lastNameShipping' className='input-lg' />
        </div>

        <div className='space-y-3.5'>
          <Label htmlFor='addressLine1' className='leading-5'>
            Address Line 1
          </Label>
          <Input type='text' placeholder='Address Line 1' id='addressLine1' className='input-lg' />
        </div>

        <div className='space-y-3.5'>
          <Label htmlFor='addressLine2' className='leading-5'>
            Address Line 2
          </Label>
          <Input type='text' placeholder='Address Line 2' id='addressLine2' className='input-lg' />
        </div>

        <div>
          <Label htmlFor='addressType' className='mb-3.5 leading-5'>
            Address Type
          </Label>
          <Select>
            <SelectTrigger className='input-lg w-full'>
              <SelectValue placeholder='Select address type' />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='house'>House</SelectItem>
              <SelectItem value='apartment'>Apartment</SelectItem>
              <SelectItem value='office'>Office</SelectItem>
              <SelectItem value='other'>Other</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className='space-y-3.5'>
          <Label htmlFor='zipCode' className='leading-5'>
            Zip
          </Label>
          <Input type='text' placeholder='Zip Code' id='zipCode' className='input-lg' />
        </div>

        <div className='space-y-3.5'>
          <Label htmlFor='city2' className='leading-5'>
            City
          </Label>
          <Input type='text' placeholder='City' id='city2' className='input-lg' />
        </div>

        <div>
          <Label htmlFor='state' className='mb-3.5 leading-5'>
            State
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

        <div className='space-y-3.5'>
          <Label htmlFor='mobilePhone' className='leading-5'>
            Mobile Phone
          </Label>
          <Input type='tel' placeholder='Mobile Phone' id='mobilePhone' className='input-lg' />
        </div>
      </div>

      <div className='mt-6'>
        <Button type='submit' size='lg' onClick={() => setActiveAccordionItem('item-3')}>
          Next Step
        </Button>
      </div>
    </form>
  )
}

export default ShippingAdress
