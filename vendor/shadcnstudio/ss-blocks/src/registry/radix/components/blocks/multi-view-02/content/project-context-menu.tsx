import type { ReactNode } from 'react'

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger
} from '@/components/ui/context-menu'
import type {
  Project,
  ProjectIcons,
  ProjectOption
} from '@/components/shadcn-studio/blocks/multi-view-02/multi-view-02'

type ProjectContextMenuProps = {
  project: Project
  statusOptions: Record<string, ProjectOption>
  priorityOptions: Record<string, ProjectOption>
  icons: ProjectIcons
  onUpdateProject: (projectId: string, patch: Partial<Project>) => void
  onDeleteProject: (projectId: string) => void
  onToggleFavorite: (projectId: string) => void
  triggerClassName?: string
  children: ReactNode
}

const ProjectContextMenu = ({
  project,
  statusOptions,
  priorityOptions,
  icons,
  onUpdateProject,
  onDeleteProject,
  onToggleFavorite,
  triggerClassName,
  children
}: ProjectContextMenuProps) => (
  <ContextMenu>
    <ContextMenuTrigger className={triggerClassName}>{children}</ContextMenuTrigger>

    <ContextMenuContent className='w-48'>
      <ContextMenuSub>
        <ContextMenuSubTrigger>Status</ContextMenuSubTrigger>
        <ContextMenuSubContent>
          {Object.entries(statusOptions).map(([key, option]) => (
            <ContextMenuItem key={key} onClick={() => onUpdateProject(project.id, { status: option })}>
              {option.icon}
              {option.label}
            </ContextMenuItem>
          ))}
        </ContextMenuSubContent>
      </ContextMenuSub>

      <ContextMenuSub>
        <ContextMenuSubTrigger>Priority</ContextMenuSubTrigger>
        <ContextMenuSubContent>
          {Object.entries(priorityOptions).map(([key, option]) => (
            <ContextMenuItem key={key} onClick={() => onUpdateProject(project.id, { priority: option })}>
              {option.icon}
              {option.label}
            </ContextMenuItem>
          ))}
        </ContextMenuSubContent>
      </ContextMenuSub>

      <ContextMenuSeparator />

      <ContextMenuItem onClick={() => onToggleFavorite(project.id)}>
        {project.isFavorited ? icons.starFilled : icons.star}
        {project.isFavorited ? 'Unfavorite' : 'Favorite'}
      </ContextMenuItem>

      <ContextMenuSeparator />

      <ContextMenuItem variant='destructive' onClick={() => onDeleteProject(project.id)}>
        {icons.trash}
        Delete
      </ContextMenuItem>
    </ContextMenuContent>
  </ContextMenu>
)

export default ProjectContextMenu
