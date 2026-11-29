'use client'

import type { ReactNode } from 'react'
import { useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'

import { cn } from '@/lib/utils'

const listItems = ['Share', 'Edit', 'Refresh']

const VISIBLE_LIMIT = 5

type Connection = {
  id: string
  name: string
  avatar?: string
  initials: string
  totalConnections: string
  isConnected: boolean
}

type Team = {
  id: string
  name: string
  avatar?: string
  initials: string
  totalMembers: string
  badgeLabel: string
}

type Props = {
  connections: Connection[]
  teams: Team[]
  className?: string
}

const PanelCard = ({
  title,
  footerLabel,
  isLoading,
  onFooterClick,
  children
}: {
  title: string
  footerLabel: string
  isLoading: boolean
  onFooterClick: () => void
  children: ReactNode
}) => (
  <Card className='flex-1'>
    <CardHeader className='flex items-center justify-between'>
      <span className='text-lg font-medium'>{title}</span>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant='ghost' size='icon' className='text-muted-foreground size-6 rounded-full'>
            <IconPlaceholder
              lucide='EllipsisVerticalIcon'
              tabler='IconDotsVertical'
              hugeicons='EllipsisVertical'
              phosphor='DotsThreeVerticalIcon'
              remixicon='RiMore2Line'
            />
            <span className='sr-only'>Menu</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end'>
          <DropdownMenuGroup>
            {listItems.map((item, index) => (
              <DropdownMenuItem key={index}>{item}</DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </CardHeader>
    <CardContent className='flex flex-1 flex-col justify-between gap-4'>{children}</CardContent>
    <CardContent>
      <Button variant='outline' className='w-full' onClick={onFooterClick} disabled={isLoading}>
        {isLoading && (
          <IconPlaceholder
            lucide='LoaderIcon'
            tabler='IconLoader'
            hugeicons='Loading03Icon'
            phosphor='SpinnerIcon'
            remixicon='RiLoader2Line'
            className='size-4 animate-spin'
          />
        )}
        {footerLabel}
      </Button>
    </CardContent>
  </Card>
)

const ConnectionsAndTeamsCard = ({ connections, teams, className }: Props) => {
  const [connectedIds, setConnectedIds] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(connections.map(connection => [connection.id, connection.isConnected]))
  )

  const [joinedTeamIds, setJoinedTeamIds] = useState<Record<string, boolean>>({})
  const [showAllConnections, setShowAllConnections] = useState(false)
  const [showAllTeams, setShowAllTeams] = useState(false)
  const [isConnectionsLoading, setIsConnectionsLoading] = useState(false)
  const [isTeamsLoading, setIsTeamsLoading] = useState(false)

  const toggleConnection = (id: string) => setConnectedIds(prev => ({ ...prev, [id]: !prev[id] }))
  const toggleTeam = (id: string) => setJoinedTeamIds(prev => ({ ...prev, [id]: !prev[id] }))

  const toggleConnectionsView = () => {
    if (showAllConnections) {
      setShowAllConnections(false)

      return
    }

    setIsConnectionsLoading(true)
    window.setTimeout(() => {
      setShowAllConnections(true)
      setIsConnectionsLoading(false)
    }, 600)
  }

  const toggleTeamsView = () => {
    if (showAllTeams) {
      setShowAllTeams(false)

      return
    }

    setIsTeamsLoading(true)
    window.setTimeout(() => {
      setShowAllTeams(true)
      setIsTeamsLoading(false)
    }, 600)
  }

  const visibleConnections = showAllConnections ? connections : connections.slice(0, VISIBLE_LIMIT)
  const visibleTeams = showAllTeams ? teams : teams.slice(0, VISIBLE_LIMIT)
  const isAnyExpanded = showAllConnections || showAllTeams

  return (
    <div
      className={cn('mx-auto flex max-w-4xl flex-col gap-6 md:flex-row', isAnyExpanded && 'md:items-start', className)}
    >
      <PanelCard
        title='Connections'
        footerLabel={showAllConnections ? 'Show Less' : 'View All Connections'}
        isLoading={isConnectionsLoading}
        onFooterClick={toggleConnectionsView}
      >
        {visibleConnections.map(connection => {
          const isConnected = connectedIds[connection.id] ?? connection.isConnected

          return (
            <div key={connection.id} className='flex items-center justify-between gap-2'>
              <div className='flex min-w-0 flex-1 items-center gap-4'>
                <Avatar size='lg' className='shrink-0'>
                  {connection.avatar ? <AvatarImage src={connection.avatar} alt={connection.name} /> : null}
                  <AvatarFallback>{connection.initials}</AvatarFallback>
                </Avatar>
                <div className='flex min-w-0 flex-col gap-0.5'>
                  <span className='truncate text-base font-medium'>{connection.name}</span>
                  <span className='text-muted-foreground truncate text-sm'>{connection.totalConnections}</span>
                </div>
              </div>
              <Button
                size='icon'
                variant={isConnected ? 'default' : 'outline'}
                onClick={() => toggleConnection(connection.id)}
                className='shrink-0 transition-transform active:scale-90'
                aria-pressed={isConnected}
                aria-label={isConnected ? `Remove ${connection.name} connection` : `Connect with ${connection.name}`}
              >
                {isConnected ? (
                  <IconPlaceholder
                    lucide='UserCheckIcon'
                    tabler='IconUserCheck'
                    hugeicons='UserCheck01Icon'
                    phosphor='UserCheckIcon'
                    remixicon='RiUserFollowLine'
                  />
                ) : (
                  <IconPlaceholder
                    lucide='UserIcon'
                    tabler='IconUser'
                    hugeicons='User02Icon'
                    phosphor='UserIcon'
                    remixicon='RiUserLine'
                  />
                )}
              </Button>
            </div>
          )
        })}
      </PanelCard>

      <PanelCard
        title='Teams'
        footerLabel={showAllTeams ? 'Show Less' : 'View All Teams'}
        isLoading={isTeamsLoading}
        onFooterClick={toggleTeamsView}
      >
        {visibleTeams.map(team => {
          const isJoined = joinedTeamIds[team.id] ?? false

          return (
            <div
              key={team.id}
              role='button'
              tabIndex={0}
              onClick={() => toggleTeam(team.id)}
              onKeyDown={event => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  toggleTeam(team.id)
                }
              }}
              aria-pressed={isJoined}
              aria-label={isJoined ? `Unhighlight ${team.name}` : `Highlight ${team.name}`}
              className={cn(
                '-mx-2 flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1 transition-colors',
                isJoined ? 'bg-primary/5 ring-primary/40 ring-1' : 'hover:bg-muted/50'
              )}
            >
              <div className='flex min-w-0 flex-1 items-center gap-4'>
                <Avatar size='lg' className='shrink-0'>
                  {team.avatar ? <AvatarImage src={team.avatar} alt={team.name} /> : null}
                  <AvatarFallback>{team.initials}</AvatarFallback>
                </Avatar>
                <div className='flex min-w-0 flex-col gap-0.5'>
                  <span className='truncate text-base font-medium'>{team.name}</span>
                  <span className='text-muted-foreground truncate text-sm'>{team.totalMembers}</span>
                </div>
              </div>
              <Badge variant={isJoined ? 'default' : 'outline'} className='h-6 shrink-0 px-2 py-1'>
                {team.badgeLabel}
              </Badge>
            </div>
          )
        })}
      </PanelCard>
    </div>
  )
}

export default ConnectionsAndTeamsCard
