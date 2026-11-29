'use client'

// React Imports
import { useEffect, useState } from 'react'

// Component Imports
import KanbanApp08 from '@/components/shadcn-studio/blocks/kanban-app-08/kanban-app-08'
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

const KanbanApp08Page = () => {
  return (
    <>
      <KanbanApp08 />
      <StandaloneToaster />
    </>
  )
}

export default KanbanApp08Page
