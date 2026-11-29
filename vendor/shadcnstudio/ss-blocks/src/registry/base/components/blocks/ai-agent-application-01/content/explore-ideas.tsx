// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

// Type Imports
import type { SuggestionCard } from '@/components/shadcn-studio/blocks/ai-agent-application-01/ai-agent-application-01'

export type ExploreIdeasProps = {
  suggestions: SuggestionCard[]
}

const ExploreIdeas = (props: ExploreIdeasProps) => {
  const { suggestions } = props

  return (
    <div className='mx-auto w-full max-w-4xl px-4 py-8 sm:px-8'>
      <div className='mb-4 flex items-center justify-between'>
        <h2 className='text-foreground text-lg font-medium'>Explore new ideas</h2>
        <a href='#' className='text-muted-foreground flex items-center gap-1 text-sm'>
          Show all
          <IconPlaceholder
            lucide='ChevronRightIcon'
            tabler='IconChevronRight'
            hugeicons='ArrowRight01Icon'
            phosphor='CaretRightIcon'
            remixicon='RiArrowRightSLine'
            className='size-3.5'
          />
        </a>
      </div>
      <div className='grid gap-3 md:grid-cols-2 lg:grid-cols-3'>
        {suggestions.map(suggestion => (
          <a href='#' key={suggestion.id} className='border-border bg-card rounded-xl border p-4 text-left'>
            <div className='text-primary bg-background mb-4 flex size-7 items-center justify-center rounded-md border'>
              {suggestion.icon}
            </div>
            <p className='text-foreground mb-2.5 text-base font-medium'>{suggestion.title}</p>
            <p className='text-muted-foreground text-sm'>{suggestion.description}</p>
          </a>
        ))}
      </div>
    </div>
  )
}

export default ExploreIdeas
