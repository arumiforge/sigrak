import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const PaymentInfo = () => {
  return (
    <form onSubmit={e => e.preventDefault()}>
      <p className='text-muted-foreground mb-6 text-base'>Add a new payment method</p>
      <div className='grid grid-cols-1 gap-x-5 gap-y-6 sm:max-md:grid-cols-2 lg:grid-cols-2'>
        <div className='space-y-3.5'>
          <Label htmlFor='card-holder-name' className='leading-5'>
            Full name (as displayed on Card)*
          </Label>
          <Input type='text' placeholder='John Doe' id='card-holder-name' className='input-lg' />
        </div>

        <div className='space-y-3.5'>
          <Label htmlFor='card-number' className='leading-5'>
            Card Number*
          </Label>
          <Input type='text' placeholder='xxxx xxxx xxxx xxxx' id='card-number' className='input-lg' />
        </div>

        <div className='space-y-3.5'>
          <Label htmlFor='card-expiration' className='leading-5'>
            Card expiration*
          </Label>
          <Input type='text' placeholder='MM/YY' id='card-expiration' className='input-lg' />
        </div>

        <div className='space-y-3.5'>
          <Label htmlFor='card-cvv' className='leading-5'>
            CVV*
          </Label>
          <Input type='text' placeholder='***' id='card-cvv' className='input-lg' />
        </div>
      </div>

      <div className='mt-6 space-y-6'>
        <Button type='submit' size='lg' className='w-full'>
          Pay Now
        </Button>

        <div className='text-muted-foreground text-base'>
          Payment processed by{' '}
          <a href='#' className='text-primary hover:underline'>
            Paddle
          </a>{' '}
          for{' '}
          <a href='#' className='text-primary hover:underline'>
            ShadcnStudio
          </a>{' '}
          - United States Of America
        </div>
      </div>
    </form>
  )
}

export default PaymentInfo
