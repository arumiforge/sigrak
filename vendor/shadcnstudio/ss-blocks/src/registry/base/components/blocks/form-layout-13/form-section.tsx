// React Imports
import type { ReactNode } from 'react'

// Component Imports
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'

type SectionProps = {
  title: string
  description: string
  action?: ReactNode
  children: ReactNode
}

type RowProps = {
  label: string
  htmlFor?: string
  description?: string
  error?: string
  children: ReactNode
}

export const FormSection = ({ title, description, action, children }: SectionProps) => (
  <Card className='bg-muted/50 gap-0 py-0'>
    <CardHeader className='flex flex-wrap items-center justify-between gap-3 px-4 py-3'>
      <div className='space-y-1'>
        <CardTitle className='text-base font-semibold'>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </div>
      {action}
    </CardHeader>
    <CardContent className='px-3 pb-3'>
      <div className='bg-background divide-y rounded-lg border'>{children}</div>
    </CardContent>
  </Card>
)

export const FormRow = ({ label, htmlFor, description, error, children }: RowProps) => (
  <div className='grid gap-3 p-4 md:grid-cols-[1fr_2fr] md:gap-6'>
    <div className='space-y-1'>
      <Label htmlFor={htmlFor} className='text-sm leading-tight font-semibold'>
        {label}
      </Label>
      {description && <p className='text-muted-foreground text-sm leading-5'>{description}</p>}
    </div>
    <div className='space-y-2'>
      {children}
      {error && (
        <p id={htmlFor ? `${htmlFor}-error` : undefined} role='alert' className='text-destructive text-sm'>
          {error}
        </p>
      )}
    </div>
  </div>
)
