'use client'

import { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Alert, AlertAction, AlertDescription, AlertTitle } from '@/registry/radix/ui/alert'

const AlertGradientDemo = () => {
  const [isActive, setIsActive] = useState(true)

  if (!isActive) return null

  return (
    <Alert className='border-accent-foreground/20 from-accent text-accent-foreground bg-linear-to-b to-transparent to-60%'>
      <IconPlaceholder
        lucide='CircleAlertIcon'
        tabler='IconExclamationCircle'
        hugeicons='AlertCircleIcon'
        phosphor='WarningCircleIcon'
        remixicon='RiErrorWarningLine'
      />
      <AlertTitle>Verify your email to activate your account</AlertTitle>
      <AlertDescription className='text-accent-foreground/60'>
        We&apos;ve sent a confirmation link to your inbox. Check your email to complete the sign-up.
      </AlertDescription>
      <AlertAction>
        <button className='cursor-pointer' onClick={() => setIsActive(false)}>
          <IconPlaceholder
            lucide='XIcon'
            tabler='IconX'
            hugeicons='Cancel01Icon'
            phosphor='XIcon'
            remixicon='RiCloseLine'
            className='size-4'
          />
          <span className='sr-only'>Close</span>
        </button>
      </AlertAction>
    </Alert>
  )
}

export default AlertGradientDemo
