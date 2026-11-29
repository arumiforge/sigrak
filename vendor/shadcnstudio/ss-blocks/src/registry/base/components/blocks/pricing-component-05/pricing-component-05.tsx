import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

import { cn } from '@/lib/utils'

type Plan = {
  name: string
  price: string
  period: string
  features: {
    websites: string
    support: string
    database: boolean | string
    bandwidth: boolean | string
    ssd: boolean | string
    email: boolean | string
    wordpress: boolean | string
    backup: boolean | string
    domain: boolean | string
    speed: string
  }
  isPopular?: boolean
}[]

const Pricing = ({
  plans,
  featureKeys,
  featureLabels
}: {
  plans: Plan
  featureKeys: string[]
  featureLabels: string[]
}) => {
  return (
    <div className='bg-card container mx-auto max-w-7xl py-8 sm:py-16 lg:py-24'>
      <div className='space-y-12 px-4 sm:space-y-16 sm:px-6 lg:space-y-24 lg:px-8'>
        <div className='flex flex-col items-center gap-4'>
          <h2 className='text-2xl font-semibold sm:text-3xl lg:text-4xl'>Choose your right plan!</h2>
          <p className='text-muted-foreground text-center text-xl'>
            Explore Our Plans and Choose the One That Best Fits Your Needs and Budget !
          </p>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead></TableHead>
              {plans.map(plan => (
                <TableHead key={plan.name} className={`${plan.isPopular && 'bg-primary rounded-t-xl'}`}>
                  <div className='flex flex-col items-center justify-center gap-1.5 py-3'>
                    <h3
                      className={cn(`text-xl font-semibold`, {
                        'text-primary-foreground': plan.isPopular
                      })}
                    >
                      {plan.name}
                    </h3>
                    <div
                      className={cn(`text-3xl font-bold`, {
                        'text-primary-foreground': plan.isPopular
                      })}
                    >
                      {plan.price}
                    </div>
                    <div
                      className={cn(`text-sm font-medium`, {
                        'text-primary-foreground': plan.isPopular,
                        'text-muted-foreground': !plan.isPopular
                      })}
                    >
                      {plan.period}
                    </div>
                  </div>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {featureLabels.map((feature, index) => {
              const featureKey = featureKeys[index]

              return (
                <TableRow key={feature}>
                  <TableCell
                    className={cn(`h-13 w-80 p-2 text-base font-medium max-lg:min-w-50`, {
                      'border-border border-b': index !== featureLabels.length - 1
                    })}
                  >
                    {feature}
                  </TableCell>
                  {plans.map(plan => {
                    const featureValue = plan.features[featureKey as keyof typeof plan.features]
                    const isLastRow = index === featureLabels.length - 1

                    return (
                      <TableCell
                        key={`${plan.name}-${feature}`}
                        className={cn(`w-53 text-center max-lg:min-w-40`, {
                          'border-border border-b': !isLastRow,
                          'bg-muted': plan.isPopular && !isLastRow,
                          'bg-primary rounded-b-xl': plan.isPopular && isLastRow
                        })}
                      >
                        {typeof featureValue === 'boolean' ? (
                          featureValue ? (
                            <div className='flex items-center justify-center'>
                              <IconPlaceholder
                                lucide='CircleCheckIcon'
                                tabler='IconCircleCheck'
                                hugeicons='CheckmarkCircle02Icon'
                                phosphor='CheckCircleIcon'
                                remixicon='RiCheckboxCircleLine'
                                className={cn(`size-6`, {
                                  'text-primary-foreground': plan.isPopular && isLastRow,
                                  'text-primary': !(plan.isPopular && isLastRow)
                                })}
                              />
                            </div>
                          ) : (
                            <span
                              className={cn({
                                'text-primary-foreground': plan.isPopular && isLastRow
                              })}
                            >
                              –
                            </span>
                          )
                        ) : (
                          <a
                            href='#'
                            className={cn(`block h-full text-base font-medium hover:underline`, {
                              'text-primary-foreground': plan.isPopular && isLastRow
                            })}
                          >
                            {featureValue}
                          </a>
                        )}
                      </TableCell>
                    )
                  })}
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}

export default Pricing
