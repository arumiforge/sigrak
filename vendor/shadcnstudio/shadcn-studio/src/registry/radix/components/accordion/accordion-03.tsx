import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/registry/radix/ui/accordion'

const items = [
  {
    icon: (
      <IconPlaceholder
        lucide='PackageIcon'
        tabler='IconPackage'
        hugeicons='PackageIcon'
        phosphor='PackageIcon'
        remixicon='RiBox3Line'
      />
    ),
    title: 'How do I track my order?',
    content: `You can track your order by logging into your account and visiting the "Orders" section. You'll receive tracking information via email once your order ships. For real-time updates, you can also use the tracking number provided in your shipping confirmation email.`
  },
  {
    icon: (
      <IconPlaceholder
        lucide='RefreshCwIcon'
        tabler='IconRefresh'
        hugeicons='Refresh04Icon'
        phosphor='ArrowsClockwiseIcon'
        remixicon='RiRefreshLine'
      />
    ),
    title: 'What is your return policy?',
    content:
      'We offer a 30-day return policy for most items. Products must be unused and in their original packaging. To initiate a return, please contact our customer service team or use the return portal in your account dashboard.'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='HeadsetIcon'
        tabler='IconHeadset'
        hugeicons='HeadsetIcon'
        phosphor='HeadsetIcon'
        remixicon='RiCustomerServiceLine'
      />
    ),
    title: 'How can I contact customer support?',
    content:
      'Our customer support team is available 24/7. You can reach us via live chat, email at support@example.com, or by phone at 1-800-123-4567. For faster service, please have your order number ready when contacting us.'
  }
]

const AccordionLeftIconDemo = () => {
  return (
    <Accordion
      type='single'
      collapsible
      className='w-full border-0 [&>*>[data-slot="accordion-content"]]:px-0'
      defaultValue='item-1'
    >
      {items.map((item, index) => (
        <AccordionItem key={index} value={`item-${index + 1}`} className='bg-transparent'>
          <AccordionTrigger className='items-center justify-start gap-4 px-0 **:data-[slot=accordion-trigger-icon]:order-first **:data-[slot=accordion-trigger-icon]:ml-0'>
            <span className='*:[svg]:text-muted-foreground flex items-center gap-4 *:[svg]:size-4 *:[svg]:shrink-0'>
              {item.icon}
              <span>{item.title}</span>
            </span>
          </AccordionTrigger>
          <AccordionContent className='text-muted-foreground'>{item.content}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}

export default AccordionLeftIconDemo
