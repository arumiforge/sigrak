// React Imports
import type { ReactNode } from 'react'

// Type Imports
import type { Extra, ExtraId, Fare } from '@/components/shadcn-studio/blocks/checkout-page-06/checkout-page-06'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Switch } from '@/components/ui/switch'

// Util Imports
import { cn } from '@/lib/utils'
import { formatPrice } from '@/components/shadcn-studio/blocks/checkout-page-06/checkout-page-06'

const EXTRA_ICONS: Record<ExtraId, ReactNode> = {
  baggage: (
    <IconPlaceholder
      lucide='BriefcaseIcon'
      tabler='IconBriefcase'
      hugeicons='Briefcase06Icon'
      phosphor='BriefcaseIcon'
      remixicon='RiBriefcaseLine'
      className='size-4'
    />
  ),
  seat: (
    <IconPlaceholder
      lucide='ArmchairIcon'
      tabler='IconArmchair'
      hugeicons='Sofa02Icon'
      phosphor='ArmchairIcon'
      remixicon='RiArmchairLine'
      className='size-4'
    />
  ),
  meal: (
    <IconPlaceholder
      lucide='UtensilsIcon'
      tabler='IconToolsKitchen2'
      hugeicons='RestaurantIcon'
      phosphor='ForkKnifeIcon'
      remixicon='RiRestaurantLine'
      className='size-4'
    />
  ),
  insurance: (
    <IconPlaceholder
      lucide='ShieldCheckIcon'
      tabler='IconShieldCheck'
      hugeicons='ShieldIcon'
      phosphor='ShieldCheckIcon'
      remixicon='RiShieldCheckLine'
      className='size-4'
    />
  )
}

type FareStepProps = {
  fares: Fare[]
  fareId: string
  onFareChange: (fareId: string) => void
  extras: Extra[]
  selectedExtraIds: ExtraId[]
  onExtraToggle: (extraId: ExtraId, checked: boolean) => void
}

const FareStep = ({ fares, fareId, onFareChange, extras, selectedExtraIds, onExtraToggle }: FareStepProps) => {
  return (
    <div className='flex flex-col gap-5'>
      <div>
        <h3 className='font-semibold'>Fare Class</h3>
        <p className='text-muted-foreground text-sm'>Choose the cabin experience that suits your trip.</p>
      </div>

      <RadioGroup
        value={fareId}
        onValueChange={value => onFareChange(String(value))}
        className='grid gap-2.5 sm:grid-cols-3'
      >
        {fares.map(fare => {
          const isSelected = fare.id === fareId

          return (
            <Card
              key={fare.id}
              onClick={() => onFareChange(fare.id)}
              className={cn(
                'group/fare cursor-pointer gap-0 py-0 transition-colors',
                isSelected
                  ? 'border-primary bg-muted'
                  : 'border-border bg-card hover:border-foreground/30 hover:bg-muted'
              )}
            >
              <CardContent className='flex flex-col gap-2.5 p-3.5 sm:p-4'>
                <div className='flex items-start justify-between gap-2'>
                  <div className='flex flex-wrap items-center gap-1.5'>
                    <span className='text-sm leading-tight font-semibold sm:text-base'>{fare.name}</span>
                    {fare.isPopular && (
                      <Badge
                        variant='secondary'
                        className={cn(
                          'px-1.5 py-0.5 text-xs leading-none transition-colors',
                          isSelected
                            ? 'bg-background text-foreground shadow-xs'
                            : 'bg-secondary text-secondary-foreground group-hover/fare:bg-background group-hover/fare:text-foreground'
                        )}
                      >
                        Popular
                      </Badge>
                    )}
                  </div>
                  <RadioGroupItem value={fare.id} aria-label={`Select ${fare.name} fare`} />
                </div>
                <p className='text-muted-foreground text-xs leading-relaxed'>{fare.description}</p>
                <div className='border-t border-dashed pt-2'>
                  <p className='text-sm leading-tight font-semibold'>
                    {fare.surcharge === 0 ? 'Included' : `+${formatPrice(fare.surcharge)}`}
                    {fare.surcharge > 0 && (
                      <span className='text-muted-foreground text-xs font-normal'> / traveler</span>
                    )}
                  </p>
                </div>
                <ul className='text-muted-foreground flex flex-col gap-1.5 pt-0.5 text-xs'>
                  {fare.perks.map(perk => (
                    <li key={perk} className='flex items-center gap-1.5'>
                      <IconPlaceholder
                        lucide='CheckIcon'
                        tabler='IconCheck'
                        hugeicons='Tick02Icon'
                        phosphor='CheckIcon'
                        remixicon='RiCheckLine'
                        className='text-primary size-3.5 shrink-0'
                      />
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )
        })}
      </RadioGroup>

      <div>
        <h3 className='font-semibold'>Travel Extras</h3>
        <p className='text-muted-foreground text-sm'>Add optional services for every traveler.</p>
      </div>

      <Card className='gap-0 overflow-hidden py-0'>
        <div className='grid grid-cols-1 divide-y sm:grid-cols-2 sm:divide-x sm:divide-y-0'>
          <div className='divide-y'>
            {extras.slice(0, 2).map(extra => (
              <div key={extra.id} className='flex items-center gap-2.5 p-3 sm:p-3.5'>
                <div className='bg-muted text-muted-foreground flex size-8 shrink-0 items-center justify-center rounded-lg'>
                  {EXTRA_ICONS[extra.id]}
                </div>
                <div className='min-w-0 flex-1'>
                  <p className='text-xs leading-tight font-medium sm:text-sm'>{extra.name}</p>
                  <p className='text-muted-foreground line-clamp-1 text-xs'>{extra.description}</p>
                </div>
                <span className='shrink-0 text-xs font-semibold sm:text-sm'>+{formatPrice(extra.price)}</span>
                <Switch
                  checked={selectedExtraIds.includes(extra.id)}
                  onCheckedChange={checked => onExtraToggle(extra.id, checked)}
                  aria-label={`Add ${extra.name}`}
                />
              </div>
            ))}
          </div>
          <div className='divide-y border-t sm:border-t-0'>
            {extras.slice(2).map(extra => (
              <div key={extra.id} className='flex items-center gap-2.5 p-3 sm:p-3.5'>
                <div className='bg-muted text-muted-foreground flex size-8 shrink-0 items-center justify-center rounded-lg'>
                  {EXTRA_ICONS[extra.id]}
                </div>
                <div className='min-w-0 flex-1'>
                  <p className='text-xs leading-tight font-medium sm:text-sm'>{extra.name}</p>
                  <p className='text-muted-foreground line-clamp-1 text-xs'>{extra.description}</p>
                </div>
                <span className='shrink-0 text-xs font-semibold sm:text-sm'>+{formatPrice(extra.price)}</span>
                <Switch
                  checked={selectedExtraIds.includes(extra.id)}
                  onCheckedChange={checked => onExtraToggle(extra.id, checked)}
                  aria-label={`Add ${extra.name}`}
                />
              </div>
            ))}
          </div>
        </div>
      </Card>
    </div>
  )
}

export default FareStep
