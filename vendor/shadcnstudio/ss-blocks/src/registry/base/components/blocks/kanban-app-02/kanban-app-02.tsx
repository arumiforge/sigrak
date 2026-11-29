'use client'

import { useMemo, useState } from 'react'

import { toast } from 'sonner'

import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { Kanban, KanbanAddColumn, KanbanBoard, KanbanOverlay } from '@/components/ui/kanban-component'
import { BoardHeader } from '@/components/shadcn-studio/blocks/kanban-app-02/content/board-header'
import { CompanyCard } from '@/components/shadcn-studio/blocks/kanban-app-02/content/company-card'
import { CompanyColumn } from '@/components/shadcn-studio/blocks/kanban-app-02/content/company-column'
import { CompanyFormDialog } from '@/components/shadcn-studio/blocks/kanban-app-02/content/company-form-dialog'
import { StageEditDialog } from '@/components/shadcn-studio/blocks/kanban-app-02/content/stage-edit-dialog'

export * from '@/components/shadcn-studio/blocks/kanban-app-02/content/company-configs'

import {
  matchesCompanyFilters,
  sortCompanies,
  type Company,
  type CompanyIcpFilter,
  type CompanyIndustry,
  type CompanySortOption,
  type KanbanAppData,
  type KanbanStageData
} from '@/components/shadcn-studio/blocks/kanban-app-02/content/company-configs'

interface KanbanApp02Props {
  data: KanbanAppData
}

const generateId = () => Math.random().toString(36).slice(2, 9)

const KanbanApp02 = ({ data }: KanbanApp02Props) => {
  const [stages, setStages] = useState<KanbanStageData[]>(data.stages)
  const [companies, setCompanies] = useState<Company[]>(data.companies)
  const [editingCompanyId, setEditingCompanyId] = useState<string | null>(null)
  const [editingStageId, setEditingStageId] = useState<string | null>(null)
  const [industryFilter, setIndustryFilter] = useState<Set<CompanyIndustry>>(new Set())
  const [icpFilter, setIcpFilter] = useState<CompanyIcpFilter>('all')
  const [sortBy, setSortBy] = useState<CompanySortOption | null>(null)

  const stageIds = useMemo(() => stages.map(stage => stage.id), [stages])

  const visibleCompanies = useMemo(
    () => companies.filter(company => matchesCompanyFilters(company, industryFilter, icpFilter)),
    [companies, industryFilter, icpFilter]
  )

  const columns = useMemo(() => {
    const grouped = Object.fromEntries(stageIds.map(id => [id, [] as Company[]])) as Record<string, Company[]>

    visibleCompanies.forEach(company => {
      const stageId = stageIds.includes(company.status) ? company.status : stageIds[0]

      grouped[stageId]?.push(company)
    })

    Object.keys(grouped).forEach(stageId => {
      grouped[stageId] = sortCompanies(grouped[stageId], sortBy)
    })

    return grouped
  }, [visibleCompanies, stageIds, sortBy])

  const editingCompany = companies.find(company => company.id === editingCompanyId) ?? null
  const editingStage = stages.find(stage => stage.id === editingStageId) ?? null

  function isDuplicateStageTitle(title: string, excludeStageId?: string) {
    const normalized = title.trim().toLowerCase()

    return stages.some(stage => stage.id !== excludeStageId && stage.title.trim().toLowerCase() === normalized)
  }

  function validateNewStageTitle(title: string) {
    if (isDuplicateStageTitle(title)) return 'A stage with this name already exists.'

    return undefined
  }

  function addStage(title: string) {
    const trimmed = title.trim()

    if (!trimmed || isDuplicateStageTitle(trimmed)) return

    const id = `${trimmed.toLowerCase().replace(/\s+/g, '-')}-${generateId()}`

    setStages(prev => [...prev, { id, title: trimmed, tone: 'neutral' }])
  }

  function deleteStage(stageId: string) {
    const occupied = columns[stageId]?.length ?? 0

    if (occupied) {
      toast.error(`Move the ${occupied} ${occupied === 1 ? 'company' : 'companies'} out of this stage first.`)

      return
    }

    setStages(prev => prev.filter(stage => stage.id !== stageId))
  }

  function addCompany(stageId: string, name: string) {
    const trimmed = name.trim()

    if (!trimmed) return

    const id = `company-${generateId()}`

    setCompanies(prev => [...prev, { id, name: trimmed, status: stageId }])
    setEditingCompanyId(id)
  }

  function createBlankCompany() {
    const id = `company-${generateId()}`

    setCompanies(prev => [...prev, { id, name: '', status: stageIds[0] }])
    setEditingCompanyId(id)
  }

  function deleteCompany(companyId: string) {
    setCompanies(prev => prev.filter(company => company.id !== companyId))
  }

  function updateCompany(companyId: string, updates: Partial<Omit<Company, 'id'>>) {
    setCompanies(prev => prev.map(company => (company.id === companyId ? { ...company, ...updates } : company)))
  }

  function toggleIndustryFilter(industry: CompanyIndustry) {
    setIndustryFilter(prev => {
      const next = new Set(prev)

      if (next.has(industry)) next.delete(industry)
      else next.add(industry)

      return next
    })
  }

  function handleValueChange(next: Record<string, Company[]>) {
    setCompanies(prev => {
      const visibleIds = new Set(
        Object.values(next)
          .flat()
          .map(company => company.id)
      )

      const hiddenByStage = new Map<string, Company[]>()

      prev.forEach(company => {
        if (visibleIds.has(company.id)) return

        const stageId = stageIds.includes(company.status) ? company.status : stageIds[0]

        hiddenByStage.set(stageId, [...(hiddenByStage.get(stageId) ?? []), company])
      })

      return stageIds.flatMap(stageId => [
        ...(next[stageId] ?? []).map(company =>
          company.status === stageId ? company : { ...company, status: stageId }
        ),
        ...(hiddenByStage.get(stageId) ?? [])
      ])
    })

    const nextOrder = Object.keys(next)

    if (nextOrder.length === stages.length && nextOrder.some((id, index) => id !== stageIds[index])) {
      setStages(prev =>
        nextOrder.map(id => prev.find(stage => stage.id === id)).filter((stage): stage is KanbanStageData => !!stage)
      )
    }
  }

  return (
    <section className='2xl:py-8'>
      <div className='mx-auto flex max-w-7xl flex-col'>
        <BoardHeader
          count={visibleCompanies.length}
          industryFilter={industryFilter}
          onToggleIndustry={toggleIndustryFilter}
          icpFilter={icpFilter}
          onIcpFilterChange={setIcpFilter}
          sortBy={sortBy}
          onSortByChange={setSortBy}
          onAddCompany={createBlankCompany}
        />

        <div className='p-3 2xl:px-6'>
          <Kanban value={columns} onValueChange={handleValueChange} getItemValue={(company: Company) => company.id}>
            <ScrollArea className='w-full'>
              <div className='flex items-start gap-4 p-1 pb-4'>
                <KanbanBoard className='flex items-start gap-4 p-0'>
                  {stages.map(stage => (
                    <CompanyColumn
                      key={stage.id}
                      value={stage.id}
                      title={stage.title}
                      tone={stage.tone}
                      companies={columns[stage.id] ?? []}
                      onEditStage={setEditingStageId}
                      onDeleteStage={deleteStage}
                      onOpenCompany={setEditingCompanyId}
                      onDeleteCompany={deleteCompany}
                      onAddCompany={addCompany}
                    />
                  ))}
                </KanbanBoard>

                <KanbanAddColumn onAdd={addStage} validate={validateNewStageTitle} />
              </div>
              <ScrollBar orientation='horizontal' />
            </ScrollArea>

            <KanbanOverlay>
              {({ value, variant }) => {
                if (variant === 'column') {
                  const stage = stages.find(item => item.id === String(value))

                  if (!stage) return null

                  return (
                    <CompanyColumn
                      value={stage.id}
                      title={stage.title}
                      tone={stage.tone}
                      companies={columns[stage.id] ?? []}
                      isOverlay
                    />
                  )
                }

                const activeCompany = companies.find(company => company.id === value)

                if (!activeCompany) return null

                return <CompanyCard company={activeCompany} isOverlay />
              }}
            </KanbanOverlay>
          </Kanban>
        </div>

        <CompanyFormDialog
          company={editingCompany}
          open={!!editingCompanyId && !!editingCompany}
          onOpenChange={open => {
            if (!open) setEditingCompanyId(null)
          }}
          onSave={updates => {
            if (editingCompanyId) updateCompany(editingCompanyId, updates)
            setEditingCompanyId(null)
          }}
        />

        <StageEditDialog
          open={!!editingStageId && !!editingStage}
          title={editingStage?.title ?? ''}
          tone={editingStage?.tone ?? 'neutral'}
          onOpenChange={open => {
            if (!open) setEditingStageId(null)
          }}
          onSave={(title, tone) => {
            if (editingStageId) {
              setStages(prev => prev.map(stage => (stage.id === editingStageId ? { ...stage, title, tone } : stage)))
            }

            setEditingStageId(null)
          }}
        />
      </div>
    </section>
  )
}

export default KanbanApp02
