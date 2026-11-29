import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Card, CardContent } from '@/components/ui/card'
import type {
  Project,
  ProjectGroup,
  ProjectIcons,
  ProjectOption
} from '@/components/shadcn-studio/blocks/multi-view-02/multi-view-02'
import ProjectContextMenu from '@/components/shadcn-studio/blocks/multi-view-02/content/project-context-menu'

type ProjectCardProps = {
  project: Project
  lead: ProjectGroup['lead']
  icons: ProjectIcons
  statusOptions: Record<string, ProjectOption>
  priorityOptions: Record<string, ProjectOption>
  onUpdateProject: (projectId: string, patch: Partial<Project>) => void
  onDeleteProject: (projectId: string) => void
  onToggleFavorite: (projectId: string) => void
}

const ProjectCard = ({
  project,
  lead,
  icons,
  statusOptions,
  priorityOptions,
  onUpdateProject,
  onDeleteProject,
  onToggleFavorite
}: ProjectCardProps) => (
  <ProjectContextMenu
    project={project}
    statusOptions={statusOptions}
    priorityOptions={priorityOptions}
    icons={icons}
    onUpdateProject={onUpdateProject}
    onDeleteProject={onDeleteProject}
    onToggleFavorite={onToggleFavorite}
  >
    <Card className='bg-card hover:bg-muted gap-2.5 border py-0 shadow-none ring-0'>
      <CardContent className='flex flex-col gap-2.5 p-3'>
        <div className='flex items-start gap-2'>
          <span className='shrink-0'>{project.icon}</span>
          <h4 className='min-w-0 flex-1 text-sm leading-snug font-medium'>{project.name}</h4>
          <div className='flex shrink-0 items-center gap-1 pt-0.5'>
            <span
              className={project.health.className}
              role='img'
              aria-label={project.health.label}
              title={project.health.label}
            >
              {project.health.icon}
            </span>
            <span
              role='img'
              aria-label={`${project.status.label}: ${project.progress}%`}
              title={`${project.status.label}: ${project.progress}%`}
            >
              {project.status.icon}
            </span>
            <span role='img' aria-label={project.priority.label} title={project.priority.label}>
              {project.priority.icon}
            </span>
          </div>
        </div>
        <div className='text-muted-foreground flex flex-wrap items-center gap-2 text-xs'>
          {lead && (
            <span className='flex min-w-0 items-center gap-1'>
              <Avatar className='size-4 shrink-0'>
                <AvatarImage src={lead.avatar} alt={lead.name} />
                <AvatarFallback className='text-[8px]'>{lead.initials}</AvatarFallback>
              </Avatar>
              <span className='truncate'>{lead.name}</span>
            </span>
          )}
          <span>{project.issues} issues</span>
        </div>
        {project.dateRange && (
          <div className='text-muted-foreground flex items-center gap-1 text-xs'>
            {icons.calendar}
            <span>{project.dateRange}</span>
          </div>
        )}
        <p className='text-muted-foreground line-clamp-2 text-xs leading-relaxed'>{project.summary}</p>
      </CardContent>
    </Card>
  </ProjectContextMenu>
)

export default ProjectCard
