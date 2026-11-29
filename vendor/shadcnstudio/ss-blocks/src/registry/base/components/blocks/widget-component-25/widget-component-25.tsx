import type { ReactElement } from 'react'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'

type Category = {
  id: string
  label: string
  amount: string
  percentage: number
  icon: ReactElement
}

type Props = {
  title: string
  description: string
  categories: Category[]
  className?: string
}

const TopCategoriesCard = ({ title, description, categories, className }: Props) => {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className='gap-0 space-y-4'>
        {categories.map(category => (
          <div key={category.id} className='flex items-center gap-4'>
            <div className='bg-muted flex size-10 shrink-0 items-center justify-center rounded-full'>
              {category.icon}
            </div>
            <div className='flex-1 space-y-1.5'>
              <div className='flex items-center justify-between text-sm'>
                <span className='font-medium'>{category.label}</span>
                <span className='text-muted-foreground font-medium'>{category.amount}</span>
              </div>
              <Progress value={category.percentage} className='*:data-[slot=progress-track]:h-1.5' />
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

export default TopCategoriesCard
