import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import FAQ from '@/components/shadcn-studio/blocks/faq-component-06/faq-component-06'

const faqItems = [
  {
    icon: (
      <IconPlaceholder
        lucide='BriefcaseBusinessIcon'
        tabler='IconBriefcase'
        hugeicons='Briefcase06Icon'
        phosphor='BriefcaseIcon'
        remixicon='RiBriefcaseLine'
      />
    ),
    question: 'What services  your agency provide?',
    answer:
      'We offer a range of travel services, including flight bookings, hotel reservations, tour packages, cruise bookings, travel insurance.'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='BookIcon'
        tabler='IconBook2'
        hugeicons='Book03Icon'
        phosphor='BookIcon'
        remixicon='RiBookLine'
      />
    ),
    question: 'How do I book a trip with your agency?',
    answer:
      'Booking a trip with us is easy! You can book online through our website, call our customer service team, or visit our office in person.'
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
    question: 'Can I customize my travel itinerary?',
    answer:
      'Absolutely! We specialize in creating tailor-made travel experiences. You can customize everything from your flights.'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='CircleDollarSignIcon'
        tabler='IconCoin'
        hugeicons='DollarCircleIcon'
        phosphor='CurrencyCircleDollar'
        remixicon='RiMoneyDollarCircleLine'
      />
    ),
    question: 'What are your payment options?',
    answer:
      'We offer several payment options for your convenience, including credit/debit card payments, bank transfers, and online payment gateways.'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='StarIcon'
        tabler='IconStar'
        hugeicons='StarIcon'
        phosphor='StarIcon'
        remixicon='RiStarLine'
      />
    ),
    question: 'Do you offer travel insurance?',
    answer:
      'Yes, we offer comprehensive travel insurance plans that cover a variety of needs, including trip cancellations, medical emergencies, lost luggage.'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='CreditCardIcon'
        tabler='IconCreditCard'
        hugeicons='CreditCardIcon'
        phosphor='CreditCardIcon'
        remixicon='RiBankCardLine'
      />
    ),
    question: 'Can you help with visa applications?',
    answer:
      'Yes, we provide visa assistance services. Our team can guide you through the application process, help gather documents, and support you until your visa is approved.'
  }
]

const FAQPage = () => {
  return <FAQ faqItems={faqItems} />
}

export default FAQPage
