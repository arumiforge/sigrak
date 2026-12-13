import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { Icon } from '~/components/icon'
import { ResponsiveDialog } from '~/components/patterns/responsive_dialog'
import { Button } from '~/components/ui/button'
import { Checkbox } from '~/components/ui/checkbox'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '~/components/ui/dropdown_menu'
import { Input } from '~/components/ui/input'
import { useT } from '~/lib/i18n'
import { cn } from '~/lib/utils'
import { bulkUndoMs } from '~/lib/preferences'
import { ALL_VIEW, type TableStateApi } from './use_table_state'
import { ViewRequestError } from './views_api'
import type { BuiltInView } from './types'

type DialogMode = { kind: 'new' } | { kind: 'rename'; id: string; name: string } | null

/**
 * The Tampilan menu (interaction-patterns.md, Saved views): built-in
 * views ("Semua" and the page's own), the person's saved views with the
 * default marked, and save, rename, default and delete. Saving reports
 * in the dialog (an error under the name field), deleting offers
 * "Urungkan".
 */
export function ViewsMenu({
  api,
  builtInViews,
  className,
}: {
  api: TableStateApi
  builtInViews: BuiltInView[]
  className?: string
}) {
  const t = useT()
  const [dialog, setDialog] = useState<DialogMode>(null)
  const active = api.activeView
  const activeName = active.id === ALL_VIEW ? t('table.saved_views.all') : active.name

  const errorText = (error: unknown) => {
    if (error instanceof ViewRequestError) {
      if (error.code === 'network') return t('table.saved_views.errors.network')
      return error.message || t('table.saved_views.errors.failed')
    }
    return t('table.saved_views.errors.failed')
  }

  const saveChanges = async () => {
    try {
      const view = await api.saveChanges()
      toast.success(t('table.saved_views.updated', { name: view.name }))
    } catch (error) {
      toast.error(errorText(error))
    }
  }

  const toggleDefault = async () => {
    try {
      await api.change(active.id, { isDefault: !isDefaultActive })
    } catch (error) {
      toast.error(errorText(error))
    }
  }

  const remove = async () => {
    const view = api.views.find((item) => item.id === active.id)
    if (!view) return
    try {
      await api.remove(view.id)
      toast.success(t('table.saved_views.deleted', { name: view.name }), {
        duration: bulkUndoMs(),
        action: {
          label: t('table.bulk.undo'),
          onClick: () => {
            api.restore(view).catch((error) => toast.error(errorText(error)))
          },
        },
      })
    } catch (error) {
      toast.error(errorText(error))
    }
  }

  const isDefaultActive = api.views.find((view) => view.id === active.id)?.isDefault ?? false

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className={cn('max-w-96', className)}
            data-testid="table-views"
          >
            <Icon name="bookmark" size={18} active={active.saved} />
            <span className="min-w-0 truncate">
              {t('table.saved_views.current', { name: activeName })}
            </span>
            {api.dirty && (
              <span className="inline-flex items-center gap-1 text-xs font-normal text-muted-foreground">
                <span aria-hidden className="size-1.5 rounded-full bg-primary" />
                {t('table.saved_views.changed')}
              </span>
            )}
            <Icon name="chevron-down" size={16} />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-72">
          <DropdownMenuLabel>{t('table.saved_views.built_in')}</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={active.id} onValueChange={api.applyView}>
            <DropdownMenuRadioItem value={ALL_VIEW}>
              {t('table.saved_views.all')}
            </DropdownMenuRadioItem>
            {builtInViews.map((view) => (
              <DropdownMenuRadioItem key={view.id} value={view.id}>
                {view.name}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>

          <DropdownMenuSeparator />
          <DropdownMenuLabel>{t('table.saved_views.mine')}</DropdownMenuLabel>
          {api.status === 'loading' && (
            <p className="px-2 py-1.5 text-sm text-muted-foreground" role="status">
              {t('table.saved_views.loading')}
            </p>
          )}
          {api.status === 'error' && (
            <div className="space-y-1 px-2 py-1.5">
              <p className="text-sm text-muted-foreground">{t('table.saved_views.load_failed')}</p>
              <DropdownMenuItem
                onSelect={(event) => {
                  event.preventDefault()
                  void api.loadViews()
                }}
              >
                <Icon name="loading" size={16} className="animate-none" />
                {t('table.saved_views.retry')}
              </DropdownMenuItem>
            </div>
          )}
          {api.views.length > 0 && (
            <DropdownMenuRadioGroup value={active.id} onValueChange={api.applyView}>
              {api.views.map((view) => (
                <DropdownMenuRadioItem key={view.id} value={view.id}>
                  <span className="min-w-0 flex-1 truncate">{view.name}</span>
                  {view.isDefault && (
                    <span className="ms-2 rounded-full bg-accent px-2 py-0.5 text-xs text-accent-foreground">
                      {t('table.saved_views.default')}
                    </span>
                  )}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          )}

          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            {active.saved && api.dirty && (
              <DropdownMenuItem onSelect={() => void saveChanges()}>
                <Icon name="check" size={16} />
                {t('table.saved_views.save_changes', { name: active.name })}
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onSelect={() => setDialog({ kind: 'new' })}>
              <Icon name="add" size={16} />
              {t('table.saved_views.save_new')}
            </DropdownMenuItem>
            {api.dirty && (
              <DropdownMenuItem onSelect={api.discardChanges}>
                <Icon name="undo" size={16} />
                {t('table.saved_views.discard')}
              </DropdownMenuItem>
            )}
          </DropdownMenuGroup>
          {active.saved && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem
                  onSelect={() => setDialog({ kind: 'rename', id: active.id, name: active.name })}
                >
                  <Icon name="edit" size={16} />
                  {t('table.saved_views.rename')}
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => void toggleDefault()}>
                  <Icon name="bookmark" size={16} active={!isDefaultActive} />
                  {isDefaultActive
                    ? t('table.saved_views.unset_default')
                    : t('table.saved_views.set_default')}
                </DropdownMenuItem>
                <DropdownMenuItem variant="destructive" onSelect={() => void remove()}>
                  <Icon name="delete" size={16} />
                  {t('table.saved_views.delete')}
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <ViewNameDialog
        mode={dialog}
        onClose={() => setDialog(null)}
        onSubmit={async (name, isDefault) => {
          if (dialog?.kind === 'rename') {
            const view = await api.change(dialog.id, { name })
            toast.success(t('table.saved_views.updated', { name: view.name }))
          } else {
            const view = await api.saveAsNew(name, isDefault)
            toast.success(t('table.saved_views.saved', { name: view.name }))
          }
        }}
        errorText={errorText}
      />
    </>
  )
}

function ViewNameDialog({
  mode,
  onClose,
  onSubmit,
  errorText,
}: {
  mode: DialogMode
  onClose: () => void
  onSubmit: (name: string, isDefault: boolean) => Promise<void>
  errorText: (error: unknown) => string
}) {
  const t = useT()
  const open = mode !== null
  const renaming = mode?.kind === 'rename'
  const [name, setName] = useState('')
  const [isDefault, setIsDefault] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [lastMode, setLastMode] = useState<DialogMode>(null)

  // A new opening starts from the current name (rename) or empty.
  if (mode !== lastMode) {
    setLastMode(mode)
    if (mode) {
      setName(mode.kind === 'rename' ? mode.name : '')
      setIsDefault(false)
      setError(null)
    }
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const clean = name.replace(/\s+/g, ' ').trim()
    if (clean === '') {
      setError(t('table.saved_views.name_hint'))
      return
    }
    setSaving(true)
    try {
      await onSubmit(clean, isDefault)
      onClose()
    } catch (caught) {
      setError(errorText(caught))
    } finally {
      setSaving(false)
    }
  }

  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={(next) => !next && onClose()}
      title={renaming ? t('table.saved_views.rename_title') : t('table.saved_views.save_new')}
    >
      <form onSubmit={submit} className="space-y-4 px-4 pb-4 sm:px-0 sm:pb-0" noValidate>
        <div className="space-y-1.5">
          <label htmlFor="table-view-name" className="text-sm font-semibold">
            {t('table.saved_views.name')}
          </label>
          <Input
            id="table-view-name"
            value={name}
            maxLength={60}
            autoFocus
            aria-invalid={error ? true : undefined}
            aria-describedby="table-view-name-hint"
            onChange={(event) => {
              setName(event.target.value)
              setError(null)
            }}
          />
          <p
            id="table-view-name-hint"
            className={cn('text-sm', error ? 'text-destructive' : 'text-muted-foreground')}
            role={error ? 'alert' : undefined}
          >
            {error ?? t('table.saved_views.name_hint')}
          </p>
        </div>
        {!renaming && (
          <div className="flex items-center gap-3">
            <Checkbox
              id="table-view-default"
              checked={isDefault}
              onCheckedChange={(next) => setIsDefault(next === true)}
            />
            <label htmlFor="table-view-default" className="cursor-pointer text-sm">
              {t('table.saved_views.make_default')}
            </label>
          </div>
        )}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={onClose}>
            {t('common.actions.cancel')}
          </Button>
          <Button type="submit" disabled={saving} data-testid="save-view">
            {renaming ? t('table.saved_views.rename') : t('table.saved_views.save')}
          </Button>
        </div>
      </form>
    </ResponsiveDialog>
  )
}
