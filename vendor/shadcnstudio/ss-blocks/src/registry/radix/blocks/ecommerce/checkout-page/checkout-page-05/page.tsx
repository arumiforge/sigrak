import CheckoutPage, {
  type CheckoutBooking
} from '@/components/shadcn-studio/blocks/checkout-page-05/checkout-page-05'

const booking: CheckoutBooking = {
  packageTitle: 'Tuscany Villa Retreat',
  packageImage: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/gallery/image-65.png',
  packageImageAlt: 'Cozy living room interior at the Tuscany villa retreat',
  location: 'Tuscany, Italy',
  duration: '5 Days / 4 Nights',
  isPremium: true,
  pricePerGuest: 899
}

const CheckoutPagePage = () => {
  return <CheckoutPage booking={booking} />
}

export default CheckoutPagePage
