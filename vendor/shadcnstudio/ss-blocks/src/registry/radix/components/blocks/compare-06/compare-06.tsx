import type { ReactNode } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type Product = {
  brand: string
  name: string
  image: string
  price: number
  originalPrice?: number
  discount?: string
  availability: 'In stock' | 'Limited stock' | 'Out of stock'
}

type FeatureValue = string | boolean | ReactNode

type ComparisonData = {
  products: Product[]
  features: {
    name: string
    values: FeatureValue[]
  }[]
}

const CompareUILib = ({ data }: { data: ComparisonData }) => {
  const renderFeatureValue = (value: FeatureValue) => {
    if (typeof value === 'boolean') {
      return value ? (
        <IconPlaceholder
          lucide='CheckIcon'
          tabler='IconCheck'
          hugeicons='Tick02Icon'
          phosphor='CheckIcon'
          remixicon='RiCheckLine'
          className='size-6 text-green-600'
        />
      ) : (
        <IconPlaceholder
          lucide='XIcon'
          tabler='IconX'
          hugeicons='Cancel01Icon'
          phosphor='XIcon'
          remixicon='RiCloseLine'
          className='text-destructive size-6'
        />
      )
    }

    return value
  }

  const getAvailabilityColor = (availability: Product['availability']) => {
    switch (availability) {
      case 'In stock':
        return 'text-green-600'
      case 'Limited stock':
        return 'text-amber-600'
      case 'Out of stock':
        return 'text-red-600'
      default:
        return 'text-muted-foreground'
    }
  }

  return (
    <div className='bg-background py-8 sm:px-6 sm:py-16 lg:px-8 lg:py-24'>
      <div className='bg-background mx-auto max-w-7xl space-y-12 rounded-3xl p-4'>
        {/* Comparison Table */}
        <Card className='overflow-hidden overflow-x-auto py-0 text-base'>
          <table className='w-full'>
            <thead>
              <tr className='border-b'>
                <th className='flex min-w-70 flex-col items-center justify-between p-4 md:min-w-98'>
                  <div className='mb-4 space-y-4 text-start md:mb-12'>
                    <p className='text-3xl font-semibold'>FLAT</p>
                    <p className='text-destructive text-6xl leading-19.5 font-semibold'>
                      25% <span className='text-foreground text-xl font-medium'>OFF</span>
                    </p>
                    <p className='text-foreground mb-7 text-2xl font-medium sm:mb-8'>EXCLUSIVE WATCH SALE</p>
                    <p className='text-muted-foreground text-lg font-normal'>
                      Hurry! Only a few units remain at this special price.
                    </p>
                  </div>
                  <Button className='w-full' size='lg'>
                    Grab a deal{' '}
                    <IconPlaceholder
                      lucide='ArrowRightIcon'
                      tabler='IconArrowRight'
                      hugeicons='ArrowRight02Icon'
                      phosphor='ArrowRightIcon'
                      remixicon='RiArrowRightLine'
                    />
                  </Button>
                </th>
                {data.products.map((product, index) => (
                  <th key={index} className='border-l text-left font-normal max-lg:min-w-64 xl:w-80'>
                    <div className='flex flex-col'>
                      <div className='bg-primary/5'>
                        <img
                          src={product.image}
                          alt={product.name}
                          className='mx-auto h-70 w-62 rounded-lg object-contain'
                        />
                      </div>
                      <div className='p-3.5'>
                        <div className='text-card-foreground font-semibold uppercase sm:text-lg'>{product.brand}</div>
                        <div className='text-muted-foreground mb-2.5 w-63 truncate overflow-hidden text-sm text-nowrap'>
                          {product.name}
                        </div>
                        <div className='flex items-center gap-1.5'>
                          <span className='text-card-foreground text-base font-semibold'>${product.price}</span>
                          {product.originalPrice && (
                            <>
                              <span className='text-muted-foreground line-through'>${product.originalPrice}</span>
                              {product.discount && <span className='text-destructive text-sm'>{product.discount}</span>}
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className='border-b'>
                <td className='text-muted-foreground border-l-0 py-5 pr-2 pl-4 text-base font-medium'>Availability</td>
                {data.products.map((product, index) => (
                  <td key={index} className='border-l py-5 pr-2 pl-4'>
                    <span className={cn('font-medium', getAvailabilityColor(product.availability))}>
                      {product.availability}
                    </span>
                  </td>
                ))}
              </tr>
              {data.features.map((feature, index) => (
                <tr
                  key={index}
                  className={cn(
                    'not-last:border-b [&>td:first-child]:border-l-0',
                    [1, 4, 8].includes(index) ? 'bg-primary/5' : ''
                  )}
                >
                  <td className='text-muted-foreground border-l py-5 pr-2 pl-4 font-medium'>{feature.name}</td>
                  {feature.values.map((value, valueIndex) => (
                    <td key={valueIndex} className='text-card-foreground border-l py-5 pr-2 pl-4 font-medium'>
                      {renderFeatureValue(value)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>
    </div>
  )
}

export default CompareUILib
