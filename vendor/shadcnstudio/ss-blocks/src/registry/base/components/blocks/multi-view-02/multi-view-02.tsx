'use client'

import type { ReactNode } from 'react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import ProjectsList from '@/components/shadcn-studio/blocks/multi-view-02/content/projects-list'
import ProjectsBoard from '@/components/shadcn-studio/blocks/multi-view-02/content/projects-board'
import CreateProjectDialog from '@/components/shadcn-studio/blocks/multi-view-02/content/create-project-dialog'

export type ProjectOption = { label: string; icon: ReactNode }

export type ProjectHealthOption = ProjectOption & { className: string }

export type Project = {
  id: string
  name: string
  summary: string
  icon: ReactNode
  health: ProjectHealthOption
  priority: ProjectOption
  status: ProjectOption
  targetDate?: string
  dateRange?: string
  issues: number
  progress: number
  isFavorited?: boolean
}

export type ProjectGroup = {
  id: string
  name: string
  lead?: { name: string; avatar: string; initials: string }
  projects: Project[]
}

export type ProjectIcons = {
  list: ReactNode
  board: ReactNode
  plus: ReactNode
  chevron: ReactNode
  calendar: ReactNode
  user: ReactNode
  box: ReactNode
  star: ReactNode
  starFilled: ReactNode
  trash: ReactNode
}

type MultiView02Props = {
  groups: ProjectGroup[]
  icons: ProjectIcons
  statusOptions: Record<string, ProjectOption>
  priorityOptions: Record<string, ProjectOption>
  defaultHealth: ProjectHealthOption
}

const MultiView02 = ({
  groups: initialGroups,
  icons,
  statusOptions,
  priorityOptions,
  defaultHealth
}: MultiView02Props) => {
  const [groups, setGroups] = useState(initialGroups)
  const [createOpen, setCreateOpen] = useState(false)
  const projectCount = groups.reduce((total, group) => total + group.projects.length, 0)

  const handleUpdateProject = (projectId: string, patch: Partial<Project>) => {
    setGroups(prev =>
      prev.map(group => ({
        ...group,
        projects: group.projects.map(project => (project.id === projectId ? { ...project, ...patch } : project))
      }))
    )
  }

  const handleToggleFavorite = (projectId: string) => {
    setGroups(prev =>
      prev.map(group => ({
        ...group,
        projects: group.projects.map(project =>
          project.id === projectId ? { ...project, isFavorited: !project.isFavorited } : project
        )
      }))
    )
  }

  const handleDeleteProject = (projectId: string) => {
    setGroups(prev =>
      prev.map(group => ({ ...group, projects: group.projects.filter(project => project.id !== projectId) }))
    )
  }

  const handleCreateProject = (groupId: string, project: Project) => {
    setGroups(prev =>
      prev.map(group => (group.id === groupId ? { ...group, projects: [project, ...group.projects] } : group))
    )
  }

  const projectActions = {
    statusOptions,
    priorityOptions,
    onUpdateProject: handleUpdateProject,
    onDeleteProject: handleDeleteProject,
    onToggleFavorite: handleToggleFavorite
  }

  return (
    <div className='bg-background min-h-full w-full min-w-0 overflow-hidden'>
      <Tabs defaultValue='list' className='min-w-0 gap-0'>
        <div className='flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3'>
          <span className='text-muted-foreground text-sm'>{projectCount} projects</span>
          <div className='flex flex-wrap items-center gap-2'>
            <TabsList aria-label='Project views' className='bg-muted h-8 rounded-lg p-1'>
              <TabsTrigger value='list' className='gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium'>
                {icons.list}
                List
              </TabsTrigger>
              <TabsTrigger value='board' className='gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium'>
                {icons.board}
                Board
              </TabsTrigger>
            </TabsList>
            <Button
              type='button'
              size='sm'
              className='bg-foreground text-background hover:bg-foreground/90'
              onClick={() => setCreateOpen(true)}
            >
              {icons.plus}
              Add New
            </Button>
          </div>
        </div>
        <TabsContent value='list' className='min-w-0'>
          <ProjectsList groups={groups} icons={icons} {...projectActions} />
        </TabsContent>
        <TabsContent value='board' className='min-w-0'>
          <ProjectsBoard groups={groups} icons={icons} onGroupsChange={setGroups} {...projectActions} />
        </TabsContent>
      </Tabs>

      <CreateProjectDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        groups={groups}
        icons={icons}
        statusOptions={statusOptions}
        priorityOptions={priorityOptions}
        defaultHealth={defaultHealth}
        onCreate={handleCreateProject}
      />
    </div>
  )
}

export default MultiView02
