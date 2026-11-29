import EmptyState from '@/components/shadcn-studio/blocks/empty-state-04/empty-state-04'

const Metrics = [
  { label: '0/10GB', desc: 'Storage used' },
  { label: '0/50', desc: 'Members' },
  { label: '0/100K', desc: 'API requests' },
  { label: '0/70K', desc: 'Web Analytics' }
]

const EmptyStatePage = () => {
  return (
    <div className='py-8 sm:py-16 lg:py-24'>
      <div className='mx-auto grid max-w-7xl gap-4 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8'>
        {Metrics.map(metrics => (
          <EmptyState key={metrics.desc} label={metrics.label} desc={metrics.desc} />
        ))}
      </div>
    </div>
  )
}

export default EmptyStatePage
