import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import MonthlyCampaignCard from '@/components/shadcn-studio/blocks/widget-monthly-campaign'

// Campaigns data
const campaignData = [
  {
    icon: (
      <IconPlaceholder
        lucide='MailIcon'
        tabler='IconMail'
        hugeicons='MailIcon'
        phosphor='EnvelopeIcon'
        remixicon='RiMailLine'
      />
    ),
    title: 'Emails',
    value: '14,250',
    percentage: '0.3%'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='MailOpenIcon'
        tabler='IconMailOpened'
        hugeicons='MailOpen01Icon'
        phosphor='EnvelopeOpenIcon'
        remixicon='RiMailOpenLine'
      />
    ),
    title: 'Opened',
    value: '4,523',
    percentage: '3.1%'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='MousePointerClickIcon'
        tabler='IconClick'
        hugeicons='CursorMagicSelection04Icon'
        phosphor='CursorClickIcon'
        remixicon='RiCursorLine'
      />
    ),
    title: 'Clicked',
    value: '1,250',
    percentage: '1.3%'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='BellRingIcon'
        tabler='IconBellRinging'
        hugeicons='BellDotIcon'
        phosphor='BellRingingIcon'
        remixicon='RiNotification2Line'
      />
    ),
    title: 'Subscribed',
    value: '750',
    percentage: '9.8%'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='TriangleAlertIcon'
        tabler='IconAlertTriangle'
        hugeicons='AlertIcon'
        phosphor='WarningIcon'
        remixicon='RiAlertLine'
      />
    ),
    title: 'Errors',
    value: '20',
    percentage: '1.5%'
  },
  {
    icon: (
      <IconPlaceholder
        lucide='CircleOffIcon'
        tabler='IconCircleOff'
        hugeicons='CircleSlashTwoIcon'
        phosphor='ProhibitIcon'
        remixicon='RiProhibitedLine'
      />
    ),
    title: 'Unsubscribed',
    value: '86',
    percentage: '0.6%'
  }
]

const WidgetCardPreview = () => {
  return (
    <div className='mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-16'>
      <div className='flex justify-center'>
        <MonthlyCampaignCard
          title='Monthly campaign state'
          subTitle='7.58k Social Visitors'
          campaignData={campaignData}
          className='w-full max-w-100'
        />
      </div>
    </div>
  )
}

export default WidgetCardPreview
