import CompareUILib from '@/components/shadcn-studio/blocks/compare-02/compare-02'

const comparisonData = {
  cards: [
    {
      image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/compare/image-03.png',
      benefits: ['Global ATM access', 'Fraud protection', 'Secure chip'],
      annualFee: '$0/year',
      rewardTitle: '1% Cash back',
      rewardDescription: 'on all purchases',
      cardType: 'debit' as const,
      rewardsType: 'cashback' as const,
      issuingBank: 'chase' as const
    },
    {
      image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/compare/image-02.png',
      benefits: ['Lounge access', 'Travel insurance', 'Higher limits'],
      annualFee: '$99/year',
      rewardTitle: '2X Bonus Points',
      rewardDescription: 'on business expenses',
      cardType: 'credit' as const,
      rewardsType: 'points' as const,
      issuingBank: 'amex' as const
    },
    {
      image: 'https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/compare/image-01.png',
      benefits: ['No FX fees', 'Instant alerts', 'High ATM limits'],
      annualFee: '$0/year',
      rewardTitle: '1% Cash back',
      rewardDescription: 'on all purchases',
      cardType: 'debit' as const,
      rewardsType: 'cashback' as const,
      issuingBank: 'other' as const
    }
  ]
}

const CompareUILibPage = () => {
  return <CompareUILib data={comparisonData} />
}

export default CompareUILibPage
