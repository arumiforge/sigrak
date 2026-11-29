// Component Imports
import PipelineByIndustryChart from '@/components/shadcn-studio/blocks/chart-pipeline-by-industry'
import type { IndustryPipelinePoint } from '@/components/shadcn-studio/blocks/chart-pipeline-by-industry'

// Open pipeline value by account industry
const pipelineByIndustryData: IndustryPipelinePoint[] = [
  { key: 'software', label: 'Software', value: 3800000 },
  { key: 'fintech', label: 'Fintech', value: 1800000 },
  { key: 'ecommerce', label: 'E-commerce', value: 1500000 },
  { key: 'manufacturing', label: 'Manufacturing', value: 893000 },
  { key: 'media', label: 'Media', value: 780000 },
  { key: 'education', label: 'Education', value: 553000 },
  { key: 'healthcare', label: 'Healthcare', value: 419000 },
  { key: 'other', label: 'Other', value: 150000 }
]

const ChartCardPreview = () => (
  <div className='py-8 sm:py-16 lg:py-24'>
    <div className='mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
      <PipelineByIndustryChart
        className='mx-auto w-full max-w-3xl'
        metric={`${pipelineByIndustryData.length} sectors`}
        data={pipelineByIndustryData}
      />
    </div>
  </div>
)

export default ChartCardPreview
