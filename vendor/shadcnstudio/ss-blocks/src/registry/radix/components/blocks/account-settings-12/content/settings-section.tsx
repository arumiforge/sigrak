import type { ReactNode } from 'react'

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'

type SettingsSectionProps = {
  title: string
  description?: string
  children: ReactNode
  footer?: ReactNode
}

const SettingsSection = ({ title, description, children, footer }: SettingsSectionProps) => {
  return (
    <Card className='shadow-none'>
      <CardContent className='grid gap-x-8 gap-y-5 xl:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]'>
        <CardHeader className='flex flex-col gap-2 px-0'>
          <CardTitle className='text-sm font-semibold'>{title}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </CardHeader>
        <div className='flex flex-col gap-5'>{children}</div>
      </CardContent>
      {footer && <CardFooter className='flex justify-end border-t'>{footer}</CardFooter>}
    </Card>
  )
}

export default SettingsSection
