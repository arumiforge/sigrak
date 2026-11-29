'use client'

import { useMemo } from 'react'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import {
  Kanban,
  KanbanBoard,
  KanbanColumn,
  KanbanColumnContent,
  KanbanItem,
  KanbanItemHandle,
  KanbanOverlay
} from '@/components/ui/kanban'
import type { KanbanMoveEvent } from '@/components/ui/kanban'
import type {
  Project,
  ProjectGroup,
  ProjectIcons,
  ProjectOption
} from '@/components/shadcn-studio/blocks/multi-view-02/multi-view-02'
import ProjectCard from '@/components/shadcn-studio/blocks/multi-view-02/content/project-card'

type ProjectsBoardProps = {
  groups: ProjectGroup[]
  icons: ProjectIcons
  onGroupsChange: (groups: ProjectGroup[]) => void
  statusOptions: Record<string, ProjectOption>
  priorityOptions: Record<string, ProjectOption>
  onUpdateProject: (projectId: string, patch: Partial<Project>) => void
  onDeleteProject: (projectId: string) => void
  onToggleFavorite: (projectId: string) => void
}

const ProjectsBoard = ({
  groups,
  icons,
  onGroupsChange,
  statusOptions,
  priorityOptions,
  onUpdateProject,
  onDeleteProject,
  onToggleFavorite
}: ProjectsBoardProps) => {
  const columns = useMemo(() => Object.fromEntries(groups.map(group => [group.id, group.projects])), [groups])

  const handleColumnsChange = (nextColumns: Record<string, Project[]>) => {
    onGroupsChange(groups.map(group => ({ ...group, projects: nextColumns[group.id] ?? [] })))
  }

  const handleMove = ({ activeContainer, activeIndex, overContainer, overIndex }: KanbanMoveEvent) => {
    const source = columns[activeContainer]
    const destination = columns[overContainer]

    if (!source?.[activeIndex] || !destination) return
    if (activeContainer === overContainer && activeIndex === overIndex) return

    const nextColumns = { ...columns, [activeContainer]: [...source] }
    const [project] = nextColumns[activeContainer].splice(activeIndex, 1)

    if (activeContainer !== overContainer) nextColumns[overContainer] = [...destination]

    nextColumns[overContainer].splice(Math.max(0, overIndex), 0, project)
    handleColumnsChange(nextColumns)
  }

  return (
    <Kanban
      value={columns}
      onValueChange={handleColumnsChange}
      onMove={handleMove}
      getItemValue={project => project.id}
      className='min-w-0'
    >
      <div
        className='min-w-0 overflow-x-auto p-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
        role='region'
        aria-label='Projects board'
        tabIndex={0}
      >
        <KanbanBoard className='flex min-h-160 w-max min-w-full items-stretch gap-4'>
          {groups.map(group => (
            <KanbanColumn
              key={group.id}
              value={group.id}
              className='bg-muted flex w-72 shrink-0 flex-col overflow-hidden rounded-xl border'
            >
              <div className='flex items-center gap-2 border-b px-3 py-2.5'>
                {group.lead ? (
                  <Avatar className='size-5'>
                    <AvatarImage src={group.lead.avatar} alt={group.lead.name} />
                    <AvatarFallback className='text-[9px]'>{group.lead.initials}</AvatarFallback>
                  </Avatar>
                ) : (
                  <span className='text-muted-foreground'>{icons.user}</span>
                )}
                <h3 className='text-sm font-semibold'>{group.name}</h3>
                <Badge className='bg-foreground text-background ml-auto rounded-full px-1.5 py-0 text-xs'>
                  {group.projects.length}
                </Badge>
              </div>
              <KanbanColumnContent value={group.id} className='min-h-24 flex-1 gap-2 p-2'>
                {group.projects.map(project => (
                  <KanbanItem key={project.id} value={project.id} tabIndex={-1}>
                    <KanbanItemHandle
                      tabIndex={0}
                      role='button'
                      aria-label={`Move ${project.name}`}
                      className='focus-visible:ring-ring block touch-none rounded-xl outline-none focus-visible:ring-2'
                    >
                      <ProjectCard
                        project={project}
                        lead={group.lead}
                        icons={icons}
                        statusOptions={statusOptions}
                        priorityOptions={priorityOptions}
                        onUpdateProject={onUpdateProject}
                        onDeleteProject={onDeleteProject}
                        onToggleFavorite={onToggleFavorite}
                      />
                    </KanbanItemHandle>
                  </KanbanItem>
                ))}
                {group.projects.length === 0 && (
                  <p className='text-muted-foreground rounded-lg border border-dashed px-3 py-6 text-center text-xs'>
                    No projects
                  </p>
                )}
              </KanbanColumnContent>
            </KanbanColumn>
          ))}
        </KanbanBoard>
      </div>
      <KanbanOverlay>
        {({ value, variant }) => {
          if (variant === 'column') return null

          const group = groups.find(group => group.projects.some(project => project.id === String(value)))
          const project = group?.projects.find(project => project.id === String(value))

          return project ? (
            <ProjectCard
              project={project}
              lead={group?.lead}
              icons={icons}
              statusOptions={statusOptions}
              priorityOptions={priorityOptions}
              onUpdateProject={onUpdateProject}
              onDeleteProject={onDeleteProject}
              onToggleFavorite={onToggleFavorite}
            />
          ) : null
        }}
      </KanbanOverlay>
    </Kanban>
  )
}

export default ProjectsBoard
