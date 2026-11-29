'use client'

// React Imports
import { useMemo, useState } from 'react'

// Type Imports
import type { AppUser } from '@/components/shadcn-studio/blocks/user-view-application-01/user-view-application-01'

// Component Imports
import { Card, CardContent } from '@/components/ui/card'
import ActivityTimeline from '@/components/shadcn-studio/blocks/user-view-application-01/content/activity-timeline'
import ProjectsDatatable from '@/components/shadcn-studio/blocks/user-view-application-01/content/projects-datatable'

// Hook Imports
import { usePagination } from '@/hooks/use-pagination'

const PAGE_SIZE = 5

type AccountTabProps = {
  user: AppUser
}

const AccountTab = ({ user }: AccountTabProps) => {
  const [search, setSearch] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  const activityLog = user.activityLog ?? []

  const filteredProjects = useMemo(() => {
    const projects = user.projects ?? []
    const query = search.trim().toLowerCase()

    if (!query) {
      return projects
    }

    return projects.filter(project => project.name.toLowerCase().includes(query))
  }, [user.projects, search])

  const totalProjects = filteredProjects.length
  const totalPages = Math.max(1, Math.ceil(totalProjects / PAGE_SIZE))
  const safeCurrentPage = Math.min(currentPage, totalPages)

  const paginatedProjects = useMemo(() => {
    const start = (safeCurrentPage - 1) * PAGE_SIZE

    return filteredProjects.slice(start, start + PAGE_SIZE)
  }, [filteredProjects, safeCurrentPage])

  const showingFrom = totalProjects === 0 ? 0 : (safeCurrentPage - 1) * PAGE_SIZE + 1
  const showingTo = Math.min(safeCurrentPage * PAGE_SIZE, totalProjects)

  const { pages, showLeftEllipsis, showRightEllipsis } = usePagination({
    currentPage: safeCurrentPage,
    totalPages,
    paginationItemsToDisplay: 2
  })

  const handleSearchChange = (value: string) => {
    setSearch(value)
    setCurrentPage(1)
  }

  return (
    <div className='space-y-6'>
      <Card className='py-0'>
        <ProjectsDatatable
          search={search}
          projects={paginatedProjects}
          totalProjects={totalProjects}
          showingFrom={showingFrom}
          showingTo={showingTo}
          currentPage={safeCurrentPage}
          totalPages={totalPages}
          pages={pages}
          showLeftEllipsis={showLeftEllipsis}
          showRightEllipsis={showRightEllipsis}
          onSearchChange={handleSearchChange}
          onPageChange={setCurrentPage}
        />
      </Card>

      <Card>
        <CardContent className='gap-0'>
          <div className='flex items-center'>
            <span className='text-lg font-medium'>User Activity Timeline</span>
          </div>
          <div>
            {activityLog.length === 0 ? (
              <p className='text-muted-foreground py-4 text-sm'>No activity yet</p>
            ) : (
              <ActivityTimeline activityLog={activityLog} />
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default AccountTab
