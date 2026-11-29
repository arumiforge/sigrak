'use client'

import { useState } from 'react'

import { Button } from '@/components/ui/button'
import type {
  Project,
  ProjectGroup,
  ProjectIcons,
  ProjectOption
} from '@/components/shadcn-studio/blocks/multi-view-02/multi-view-02'
import ProjectRow from '@/components/shadcn-studio/blocks/multi-view-02/content/project-row'

type ProjectActions = {
  statusOptions: Record<string, ProjectOption>
  priorityOptions: Record<string, ProjectOption>
  onUpdateProject: (projectId: string, patch: Partial<Project>) => void
  onDeleteProject: (projectId: string) => void
  onToggleFavorite: (projectId: string) => void
}

const ProjectGroupSection = ({
  group,
  icons,
  ...actions
}: { group: ProjectGroup; icons: ProjectIcons } & ProjectActions) => {
  const [isOpen, setIsOpen] = useState(true)

  return (
    <section className='mb-4'>
      <div className='mx-4 flex items-center gap-2 py-1.5'>
        <Button
          type='button'
          size='icon-xs'
          variant='ghost'
          aria-label={`${isOpen ? 'Collapse' : 'Expand'} ${group.name}`}
          aria-expanded={isOpen}
          aria-controls={`projects-${group.id}`}
          onClick={() => setIsOpen(!isOpen)}
        >
          <span className={`text-muted-foreground transition-transform ${isOpen ? 'rotate-90' : ''}`}>
            {icons.chevron}
          </span>
        </Button>
        <h3 className='text-sm font-semibold'>{group.name}</h3>
        <span className='text-muted-foreground text-xs'>{group.projects.length}</span>
      </div>
      <div id={`projects-${group.id}`} hidden={!isOpen} className='mx-4 overflow-hidden rounded-lg border'>
        {group.projects.map(project => (
          <ProjectRow key={project.id} project={project} lead={group.lead} icons={icons} {...actions} />
        ))}
      </div>
    </section>
  )
}

const ProjectsList = ({
  groups,
  icons,
  ...actions
}: { groups: ProjectGroup[]; icons: ProjectIcons } & ProjectActions) => (
  <div>
    <div className='text-muted-foreground flex items-center gap-3 border-b py-2 pr-7 pl-15 text-xs font-medium'>
      <span className='min-w-0 flex-1'>Name</span>
      <span className='w-28 shrink-0 text-center max-lg:hidden'>Health</span>
      <span className='w-10 shrink-0 text-center'>Priority</span>
      <span className='w-20 shrink-0 text-center max-sm:hidden'>Lead</span>
      <span className='w-35 shrink-0 text-center max-md:hidden'>Target date</span>
      <span className='w-8 shrink-0 text-center max-lg:hidden'>Issues</span>
      <span className='w-20 shrink-0 text-center max-lg:hidden'>Status</span>
    </div>
    <div className='py-2'>
      {groups.map(group => (
        <ProjectGroupSection key={group.id} group={group} icons={icons} {...actions} />
      ))}
    </div>
  </div>
)

export default ProjectsList
