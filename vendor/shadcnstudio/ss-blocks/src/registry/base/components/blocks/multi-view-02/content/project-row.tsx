import type {
  Project,
  ProjectGroup,
  ProjectIcons,
  ProjectOption
} from '@/components/shadcn-studio/blocks/multi-view-02/multi-view-02'
import ProjectContextMenu from '@/components/shadcn-studio/blocks/multi-view-02/content/project-context-menu'

type ProjectRowProps = {
  project: Project
  lead: ProjectGroup['lead']
  icons: ProjectIcons
  statusOptions: Record<string, ProjectOption>
  priorityOptions: Record<string, ProjectOption>
  onUpdateProject: (projectId: string, patch: Partial<Project>) => void
  onDeleteProject: (projectId: string) => void
  onToggleFavorite: (projectId: string) => void
}

const ProjectRow = ({
  project,
  lead,
  icons,
  statusOptions,
  priorityOptions,
  onUpdateProject,
  onDeleteProject,
  onToggleFavorite
}: ProjectRowProps) => (
  <ProjectContextMenu
    project={project}
    statusOptions={statusOptions}
    priorityOptions={priorityOptions}
    icons={icons}
    onUpdateProject={onUpdateProject}
    onDeleteProject={onDeleteProject}
    onToggleFavorite={onToggleFavorite}
    triggerClassName='flex h-15 w-full items-center gap-3 border-b px-3 last:border-b-0'
  >
    <span className='shrink-0'>{project.icon}</span>
    <div className='flex min-w-0 flex-1 flex-col gap-0.5'>
      <span className='truncate text-sm font-medium' title={project.name}>
        {project.name}
      </span>
      <span className='text-muted-foreground truncate text-sm' title={project.summary}>
        {project.summary}
      </span>
    </div>
    <span className={`flex w-28 shrink-0 items-center gap-1 text-sm max-lg:hidden ${project.health.className}`}>
      {project.health.icon}
      {project.health.label}
    </span>
    <span
      className='flex w-10 shrink-0 items-center justify-center'
      role='img'
      aria-label={project.priority.label}
      title={project.priority.label}
    >
      {project.priority.icon}
    </span>
    <span className='text-muted-foreground w-20 shrink-0 truncate text-sm max-sm:hidden' title={lead?.name}>
      {lead?.name ?? '—'}
    </span>
    <span className='text-muted-foreground w-35 shrink-0 text-center text-sm max-md:hidden'>
      {project.targetDate ?? '—'}
    </span>
    <span className='text-muted-foreground w-8 shrink-0 text-center text-sm max-lg:hidden'>{project.issues}</span>
    <span
      className='text-muted-foreground flex w-20 shrink-0 items-center justify-end gap-1 text-sm max-lg:hidden'
      aria-label={`${project.status.label}: ${project.progress}%`}
      title={project.status.label}
    >
      {project.status.icon}
      {project.progress}%
    </span>
  </ProjectContextMenu>
)

export default ProjectRow
