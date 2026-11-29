'use client'

// React Imports
import { useEffect, useState } from 'react'

// Component Imports
import KanbanApp09 from '@/components/shadcn-studio/blocks/kanban-app-09/kanban-app-09'
import { Toaster } from '@/components/ui/sonner'

// Skip rendering when a <Toaster /> is already mounted elsewhere in the app (e.g. the host's
// root layout) so this block's toasts don't render twice.
function StandaloneToaster() {
  const [shouldRender, setShouldRender] = useState(false)

  useEffect(() => {
    if (!document.querySelector('[data-sonner-toaster]')) setShouldRender(true)
  }, [])

  if (!shouldRender) return null

  return <Toaster />
}

const KanbanApp09Page = () => {
  return (
    <>
      <KanbanApp09 />
      <StandaloneToaster />
    </>
  )
}

export default KanbanApp09Page
