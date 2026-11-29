import StatisticsScoreCard, {
  type StatisticsScoreCardProps
} from '@/components/shadcn-studio/blocks/statistics-score-card'

//  Data
const scoreData: StatisticsScoreCardProps[] = [
  {
    label: 'Credit Health',
    description: 'Based on payment history and credit utilization',
    score: 82
  },
  {
    label: 'Budget Adherence',
    description: 'Percentage of months staying within budget',
    score: 61
  },
  {
    label: 'Cash Flow Stability',
    description: 'Consistency of income vs. expenses over time',
    score: 38
  },
  {
    label: 'Savings Rate',
    description: 'Consistent monthly income savings portion',
    score: 55
  }
]

//  Preview

const StatisticsCardPreview = () => {
  return (
    <div className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        {/* Cards */}
        <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
          {scoreData.map(card => (
            <StatisticsScoreCard key={card.label} {...card} />
          ))}
        </div>
      </div>
    </div>
  )
}

export default StatisticsCardPreview
