import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import ContactUs from '@/components/shadcn-studio/blocks/contact-us-page-07/contact-us-page-07'

// Contact methods data
const contactMethods = [
  {
    icon: (
      <IconPlaceholder
        lucide='PencilIcon'
        tabler='IconPencil'
        hugeicons='Edit03Icon'
        phosphor='PencilIcon'
        remixicon='RiPencilLine'
      />
    ),
    title: 'Drop us a line',
    description: 'Check out cool new spots, try out yummy local foods, and dive into different cultures.'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='Clock7Icon'
        tabler='IconClockHour7'
        hugeicons='Clock7'
        phosphor='ClockIcon'
        remixicon='RiTimeLine'
      />
    ),
    title: 'Business hours',
    description: 'Check out cool new spots, try out yummy local foods, and dive into different cultures.'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='MapPinIcon'
        tabler='IconMapPin'
        hugeicons='Location01Icon'
        phosphor='MapPinIcon'
        remixicon='RiMapPinLine'
      />
    ),
    title: 'Visit our office',
    description: 'Check out cool new spots, try out yummy local foods, and dive into different cultures.'
  }
]

// Location data
const locations = [
  {
    name: 'Paris',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/contact-us/image-8.png',
    address: '908 New Hampshire Avenue, 95872',
    phone: '+1 308-785-2145',
    email: 'johndoe@gmail.com'
  },
  {
    name: 'London',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/contact-us/image-7.png',
    address: '45 Baker Street, London, NW1 6XE',
    phone: '+1 555-012-3456',
    email: 'janedoe@example.com'
  },
  {
    name: 'New York',
    image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/contact-us/image-6.png',
    address: '123 Broadway, New York, NY 10001',
    phone: '+1 555-123-4567',
    email: 'Sandy@newmail.com'
  }
]

const ContactUsPage = () => {
  return <ContactUs contactMethods={contactMethods} locations={locations} />
}

export default ContactUsPage
