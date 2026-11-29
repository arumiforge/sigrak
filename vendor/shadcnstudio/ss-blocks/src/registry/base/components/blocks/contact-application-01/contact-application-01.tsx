'use client'

// React Imports
import { useMemo, useState } from 'react'

// Component Imports
import LeftPanel from '@/components/shadcn-studio/blocks/contact-application-01/content/left-panel'
import MidPanel from '@/components/shadcn-studio/blocks/contact-application-01/content/mid-panel'
import RightPanel from '@/components/shadcn-studio/blocks/contact-application-01/content/right-panel'

// Util Imports
import { cn } from '@/lib/utils'

export type ContactLabel = 'lead' | 'partner' | 'customer' | 'vip' | 'freelancer' | 'supplier'

export const CONTACT_LABELS: ContactLabel[] = ['lead', 'partner', 'customer', 'vip', 'freelancer', 'supplier']

export const CONTACT_LABEL_STYLES: Record<ContactLabel, string> = {
  lead: 'bg-blue-500',
  partner: 'bg-purple-500',
  customer: 'bg-emerald-500',
  vip: 'bg-amber-500',
  freelancer: 'bg-orange-500',
  supplier: 'bg-pink-500'
}

export type ContactStatus = 'active' | 'inactive' | 'prospect'
export type ContactStatusFilter = 'all' | ContactStatus
export type ContactNavItem = 'all' | 'favourites' | 'spam' | 'blocked'
export type ContactViewMode = 'grid' | 'list'
export type ContactSortOrder = 'asc' | 'desc'

export type Contact = {
  id: string
  firstName: string
  lastName: string
  image?: string
  email?: string
  phone: string
  city?: string
  notes?: string
  addedDate: Date
  labels: ContactLabel[]
  status: ContactStatus
  isFavourite: boolean
  isBlocked: boolean
  isSpam: boolean
}

export type ContactFormValues = {
  firstName: string
  lastName: string
  email: string
  phone: string
  city: string
  notes: string
  labels: ContactLabel[]
  image?: string
}

export const getContactName = (contact: Contact) => `${contact.firstName} ${contact.lastName}`

export const getContactInitials = (firstName: string, lastName: string) => {
  const firstInitial = firstName.trim().charAt(0)
  const lastInitial = lastName.trim().charAt(0)

  if (!firstInitial && !lastInitial) return '?'

  return `${firstInitial}${lastInitial}`.toUpperCase()
}

export type ContactDropdownActions = {
  showEditAction: boolean
  showFavouriteAction: boolean
  showSpamAction: boolean
  showNotSpamAction: boolean
  showBlockAction: boolean
  showDeleteAction: boolean
}

export const getContactDropdownActions = (
  contact: Pick<Contact, 'isBlocked' | 'isSpam' | 'isFavourite'>
): ContactDropdownActions => {
  if (contact.isBlocked) {
    return {
      showEditAction: false,
      showFavouriteAction: false,
      showSpamAction: false,
      showNotSpamAction: false,
      showBlockAction: true,
      showDeleteAction: false
    }
  }

  if (contact.isSpam) {
    return {
      showEditAction: true,
      showFavouriteAction: false,
      showSpamAction: false,
      showNotSpamAction: true,
      showBlockAction: true,
      showDeleteAction: true
    }
  }

  return {
    showEditAction: true,
    showFavouriteAction: true,
    showSpamAction: true,
    showNotSpamAction: false,
    showBlockAction: true,
    showDeleteAction: true
  }
}

function matchesNavFilter(contact: Contact, activeNav: ContactNavItem) {
  switch (activeNav) {
    case 'all':
      return !contact.isBlocked && !contact.isSpam
    case 'favourites':
      return contact.isFavourite && !contact.isBlocked && !contact.isSpam
    case 'spam':
      return contact.isSpam
    case 'blocked':
      return contact.isBlocked
  }
}

function matchesLabelFilter(contact: Contact, activeLabel: ContactLabel | null) {
  if (!activeLabel) return true

  return contact.labels.includes(activeLabel) && !contact.isBlocked && !contact.isSpam
}

function matchesStatusFilter(contact: Contact, filter: ContactStatusFilter) {
  if (filter === 'all') return true

  return contact.status === filter
}

function matchesSearchQuery(contact: Contact, query: string) {
  const normalizedQuery = query.trim().toLowerCase()

  if (!normalizedQuery) return true

  const searchableFields = [getContactName(contact), contact.email, contact.phone, contact.city, ...contact.labels]

  return searchableFields.some(field => field?.toLowerCase().includes(normalizedQuery))
}

function sortContacts(contacts: Contact[], sortOrder: ContactSortOrder) {
  return [...contacts].sort((a, b) => {
    const comparison = getContactName(a).localeCompare(getContactName(b))

    return sortOrder === 'asc' ? comparison : -comparison
  })
}

function groupContactsByLetter(contacts: Contact[], sortOrder: ContactSortOrder) {
  const sorted = sortContacts(contacts, sortOrder)
  const groups = new Map<string, Contact[]>()

  for (const contact of sorted) {
    const letter = contact.firstName.charAt(0).toUpperCase()
    const letterContacts = groups.get(letter) ?? []

    groups.set(letter, [...letterContacts, contact])
  }

  return Array.from(groups.entries()).sort(([letterA], [letterB]) =>
    sortOrder === 'asc' ? letterA.localeCompare(letterB) : letterB.localeCompare(letterA)
  )
}

const toggleArrayValue = <T,>(items: T[], value: T): T[] =>
  items.includes(value) ? items.filter(item => item !== value) : [...items, value]

const useContactApp = (initialContacts: Contact[]) => {
  // States
  const [contacts, setContacts] = useState<Contact[]>(initialContacts)
  const [activeNav, setActiveNavState] = useState<ContactNavItem>('all')
  const [activeLabel, setActiveLabelState] = useState<ContactLabel | null>(null)
  const [statusFilter, setStatusFilterState] = useState<ContactStatusFilter>('all')
  const [searchQuery, setSearchQueryState] = useState('')
  const [sortOrder, setSortOrder] = useState<ContactSortOrder>('asc')
  const [view, setView] = useState<ContactViewMode>('list')
  const [selectedContactId, setSelectedContactId] = useState<string | null>(null)
  const [isCreatingContact, setIsCreatingContact] = useState(false)
  const [isSelectionMode, setIsSelectionMode] = useState(false)
  const [checkedContactIds, setCheckedContactIds] = useState<string[]>([])

  const selectedContact = useMemo(
    () => contacts.find(contact => contact.id === selectedContactId) ?? null,
    [contacts, selectedContactId]
  )

  const visibleContacts = useMemo(
    () =>
      contacts
        .filter(contact =>
          activeLabel ? matchesLabelFilter(contact, activeLabel) : matchesNavFilter(contact, activeNav)
        )
        .filter(contact => matchesStatusFilter(contact, statusFilter))
        .filter(contact => matchesSearchQuery(contact, searchQuery)),
    [contacts, activeNav, activeLabel, statusFilter, searchQuery]
  )

  const sortedContacts = useMemo(() => sortContacts(visibleContacts, sortOrder), [visibleContacts, sortOrder])

  const groupedContacts = useMemo(() => groupContactsByLetter(visibleContacts, sortOrder), [visibleContacts, sortOrder])

  const visibleContactIds = useMemo(() => visibleContacts.map(contact => contact.id), [visibleContacts])

  const navCounts = useMemo(
    () => ({
      all: contacts.filter(contact => !contact.isBlocked && !contact.isSpam).length,
      favourites: contacts.filter(contact => contact.isFavourite && !contact.isBlocked && !contact.isSpam).length,
      spam: contacts.filter(contact => contact.isSpam).length,
      blocked: contacts.filter(contact => contact.isBlocked).length
    }),
    [contacts]
  )

  const labelCounts = useMemo(() => {
    const counts = Object.fromEntries(CONTACT_LABELS.map(label => [label, 0])) as Record<ContactLabel, number>

    for (const contact of contacts) {
      if (contact.isBlocked || contact.isSpam) continue

      for (const label of contact.labels) {
        counts[label] += 1
      }
    }

    return counts
  }, [contacts])

  const setActiveNav = (nav: ContactNavItem) => {
    setActiveNavState(nav)
    setActiveLabelState(null)
    setStatusFilterState('all')
    setCheckedContactIds([])
  }

  const setActiveLabel = (label: ContactLabel) => {
    setActiveLabelState(label)
    setStatusFilterState('all')
    setSelectedContactId(null)
    setIsCreatingContact(false)
    setCheckedContactIds([])
  }

  const setStatusFilter = (filter: ContactStatusFilter) => {
    setStatusFilterState(filter)
    setCheckedContactIds([])
  }

  const setSearchQuery = (value: string) => {
    setSearchQueryState(value)
    setCheckedContactIds([])
  }

  const selectContact = (id: string) => {
    setSelectedContactId(id)
    setIsCreatingContact(false)
    setIsSelectionMode(false)
    setCheckedContactIds([])
  }

  const clearSelectedContact = () => {
    setSelectedContactId(null)
    setIsCreatingContact(false)
  }

  const openCreateContact = () => {
    setIsCreatingContact(true)
    setSelectedContactId(null)
    setIsSelectionMode(false)
    setCheckedContactIds([])
  }

  const closeCreateContact = () => setIsCreatingContact(false)

  const addContact = (input: ContactFormValues) => {
    const newContact: Contact = {
      id: `contact-${crypto.randomUUID()}`,
      firstName: input.firstName.trim(),
      lastName: input.lastName.trim(),
      email: input.email.trim() || undefined,
      phone: input.phone.trim(),
      city: input.city.trim() || undefined,
      notes: input.notes.trim() || undefined,
      image: input.image,
      addedDate: new Date(),
      labels: input.labels,
      status: 'active',
      isFavourite: false,
      isBlocked: false,
      isSpam: false
    }

    setContacts(current => [...current, newContact])
    setIsCreatingContact(false)
    setSelectedContactId(newContact.id)
  }

  const enterSelectionMode = () => {
    setIsSelectionMode(true)
    setSelectedContactId(null)
    setIsCreatingContact(false)
  }

  const exitSelectionMode = () => {
    setIsSelectionMode(false)
    setCheckedContactIds([])
  }

  const toggleCheckContact = (id: string) => setCheckedContactIds(current => toggleArrayValue(current, id))

  const toggleCheckAll = (ids: string[]) => {
    const allChecked = ids.length > 0 && ids.every(id => checkedContactIds.includes(id))

    setCheckedContactIds(current =>
      allChecked ? current.filter(id => !ids.includes(id)) : [...new Set([...current, ...ids])]
    )
  }

  return {
    contacts,
    activeNav,
    activeLabel,
    statusFilter,
    searchQuery,
    sortOrder,
    view,
    selectedContact,
    isCreatingContact,
    isSelectionMode,
    checkedContactIds,
    visibleContacts,
    sortedContacts,
    groupedContacts,
    visibleContactIds,
    navCounts,
    labelCounts,
    setActiveNav,
    setActiveLabel,
    setStatusFilter,
    setSearchQuery,
    setSortOrder,
    setView,
    selectContact,
    clearSelectedContact,
    openCreateContact,
    closeCreateContact,
    addContact,
    enterSelectionMode,
    exitSelectionMode,
    toggleCheckContact,
    toggleCheckAll
  }
}

const ContactApplication01 = ({ contacts }: { contacts: Contact[] }) => {
  const contactApp = useContactApp(contacts)

  const showDetailPanel = contactApp.isCreatingContact || contactApp.selectedContact !== null

  const leftPanelProps = {
    contacts: contactApp.contacts,
    activeNav: contactApp.activeNav,
    activeLabel: contactApp.activeLabel,
    navCounts: contactApp.navCounts,
    labelCounts: contactApp.labelCounts,
    onNavChange: contactApp.setActiveNav,
    onLabelChange: contactApp.setActiveLabel,
    onNewContact: contactApp.openCreateContact
  }

  return (
    <section className='p-3 2xl:py-16'>
      <div className='mx-auto max-w-7xl 2xl:px-6'>
        <div className='flex h-[calc(100dvh-4rem)] min-h-200 flex-col sm:h-[calc(100dvh-8rem)] 2xl:min-h-225'>
          <div className='bg-card grid h-full min-h-0 grid-cols-12 overflow-hidden rounded-lg border'>
            <div className='col-span-4 hidden min-h-0 overflow-hidden border-r md:block lg:col-span-3 2xl:col-span-2'>
              <LeftPanel {...leftPanelProps} />
            </div>

            <div
              className={cn(
                'col-span-12 flex min-h-0 flex-col overflow-hidden md:col-span-8 lg:col-span-9 2xl:col-span-5 2xl:border-r',
                showDetailPanel && 'max-2xl:hidden'
              )}
            >
              <MidPanel
                leftPanelProps={leftPanelProps}
                sortedContacts={contactApp.sortedContacts}
                groupedContacts={contactApp.groupedContacts}
                visibleContactIds={contactApp.visibleContactIds}
                statusFilter={contactApp.statusFilter}
                searchQuery={contactApp.searchQuery}
                sortOrder={contactApp.sortOrder}
                view={contactApp.view}
                selectedContactId={contactApp.selectedContact?.id ?? null}
                isSelectionMode={contactApp.isSelectionMode}
                checkedContactIds={contactApp.checkedContactIds}
                onSearchQueryChange={contactApp.setSearchQuery}
                onSortOrderChange={contactApp.setSortOrder}
                onStatusFilterChange={contactApp.setStatusFilter}
                onViewChange={contactApp.setView}
                onSelectContact={contactApp.selectContact}
                onEnterSelectionMode={contactApp.enterSelectionMode}
                onExitSelectionMode={contactApp.exitSelectionMode}
                onToggleCheckContact={contactApp.toggleCheckContact}
                onToggleCheckAll={contactApp.toggleCheckAll}
              />
            </div>

            <div
              className={cn(
                'col-span-12 min-h-0 overflow-hidden md:col-span-8 lg:col-span-9 2xl:col-span-5',
                !showDetailPanel && 'max-2xl:hidden'
              )}
            >
              <RightPanel
                selectedContact={contactApp.selectedContact}
                isCreatingContact={contactApp.isCreatingContact}
                onNewContact={contactApp.openCreateContact}
                onCloseDetail={contactApp.clearSelectedContact}
                onCloseCreate={contactApp.closeCreateContact}
                onSaveCreate={contactApp.addContact}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default ContactApplication01
