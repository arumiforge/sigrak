'use client'

import { useState } from 'react'

import { toast } from 'sonner'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Field, FieldContent, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'

const ExportDataDialog = () => {
  const [open, setOpen] = useState(false)

  const handleExport = () => {
    setOpen(false)
    toast.success("We'll email your export within 24 hours")
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type='button' variant='outline'>
          <IconPlaceholder
            lucide='DownloadIcon'
            tabler='IconDownload'
            hugeicons='Download04Icon'
            phosphor='DownloadSimpleIcon'
            remixicon='RiDownloadLine'
          />
          Export My Data
        </Button>
      </DialogTrigger>
      <DialogContent className='sm:max-w-100'>
        <DialogHeader>
          <DialogTitle>Export your data</DialogTitle>
          <DialogDescription>
            We&apos;ll package your accounts, transactions and settings into a downloadable file and email you a link.
          </DialogDescription>
        </DialogHeader>
        <div className='flex flex-col-reverse gap-4 sm:flex-row sm:justify-end'>
          <DialogClose asChild>
            <Button variant='outline'>Cancel</Button>
          </DialogClose>
          <Button type='button' onClick={handleExport}>
            Request Export
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

const DataSharing = () => {
  const [enabled, setEnabled] = useState(true)

  return (
    <Field orientation='horizontal' className='items-center!'>
      <FieldContent>
        <FieldLabel htmlFor='account-settings-09-data-sharing'>Data sharing</FieldLabel>
        <FieldDescription>
          Allow anonymized usage data to be shared with third parties to improve Finora
        </FieldDescription>
      </FieldContent>
      <Switch
        id='account-settings-09-data-sharing'
        checked={enabled}
        onCheckedChange={checked => {
          setEnabled(checked)
          toast.success(checked ? 'Data sharing enabled' : 'Data sharing disabled')
        }}
      />
    </Field>
  )
}

const ClearData = () => {
  const [isClearTransactionsOpen, setIsClearTransactionsOpen] = useState(false)
  const [isClearNotificationsOpen, setIsClearNotificationsOpen] = useState(false)

  return (
    <div className='flex flex-col gap-4'>
      <Field orientation='horizontal' className='items-center!'>
        <FieldContent>
          <FieldLabel>Transaction history</FieldLabel>
          <FieldDescription>Permanently delete all recorded transactions from Finora</FieldDescription>
        </FieldContent>
        <AlertDialog open={isClearTransactionsOpen} onOpenChange={setIsClearTransactionsOpen}>
          <AlertDialogTrigger asChild>
            <Button type='button' variant='outline'>
              Clear
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Clear transaction history?</AlertDialogTitle>
              <AlertDialogDescription>
                This permanently deletes every transaction record. This cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  setIsClearTransactionsOpen(false)
                  toast.success('Transaction history cleared')
                }}
              >
                Clear
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </Field>

      <Field orientation='horizontal' className='items-center!'>
        <FieldContent>
          <FieldLabel>Notification history</FieldLabel>
          <FieldDescription>Permanently delete your past notification log</FieldDescription>
        </FieldContent>
        <AlertDialog open={isClearNotificationsOpen} onOpenChange={setIsClearNotificationsOpen}>
          <AlertDialogTrigger asChild>
            <Button type='button' variant='outline'>
              Clear
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Clear notification history?</AlertDialogTitle>
              <AlertDialogDescription>
                This permanently deletes your past notification log. This cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  setIsClearNotificationsOpen(false)
                  toast.success('Notification history cleared')
                }}
              >
                Clear
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </Field>
    </div>
  )
}

const ThirdPartyApps = () => {
  return (
    <div className='flex flex-col gap-4'>
      <Field>
        <FieldContent>
          <FieldLabel>Third-party app permissions</FieldLabel>
          <FieldDescription>External apps and integrations that have access to your Finora data</FieldDescription>
        </FieldContent>
      </Field>

      <Empty>
        <EmptyHeader>
          <EmptyMedia variant='icon'>
            <IconPlaceholder
              lucide='PlugIcon'
              tabler='IconPlug'
              hugeicons='Plug01Icon'
              phosphor='PlugIcon'
              remixicon='RiPlug3Line'
            />
          </EmptyMedia>
          <EmptyTitle>No third-party apps connected</EmptyTitle>
          <EmptyDescription>Apps you authorize to access your Finora data will appear here</EmptyDescription>
        </EmptyHeader>
      </Empty>
    </div>
  )
}

const DataInfo = () => {
  return (
    <div className='flex flex-col gap-4'>
      <Field>
        <FieldContent>
          <FieldLabel>Data retention</FieldLabel>
          <FieldDescription>
            We keep your account and transaction data for as long as your account is active, and for up to 90 days after
            deletion to support recovery. Exported data and backups are retained for up to 12 months for compliance
            purposes.
          </FieldDescription>
        </FieldContent>
      </Field>

      <div className='flex flex-wrap gap-4'>
        <a href='#' className='text-primary inline-flex items-center gap-1.5 text-sm font-medium hover:underline'>
          Privacy Policy
          <IconPlaceholder
            lucide='ExternalLinkIcon'
            tabler='IconExternalLink'
            hugeicons='LinkSquare02Icon'
            phosphor='ArrowSquareOutIcon'
            remixicon='RiExternalLinkLine'
            className='size-3.5'
          />
        </a>
        <a href='#' className='text-primary inline-flex items-center gap-1.5 text-sm font-medium hover:underline'>
          Terms of Service
          <IconPlaceholder
            lucide='ExternalLinkIcon'
            tabler='IconExternalLink'
            hugeicons='LinkSquare02Icon'
            phosphor='ArrowSquareOutIcon'
            remixicon='RiExternalLinkLine'
            className='size-3.5'
          />
        </a>
      </div>
    </div>
  )
}

const DeleteAccount = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  return (
    <Field orientation='responsive'>
      <FieldContent>
        <FieldLabel>Delete account</FieldLabel>
        <FieldDescription>
          Permanently remove your Finora account, including all accounts, transactions and saved settings
        </FieldDescription>
      </FieldContent>
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogTrigger asChild>
          <Button
            type='button'
            variant='outline'
            className='border-destructive! text-destructive! hover:bg-destructive/10! shrink-0'
          >
            <IconPlaceholder
              lucide='Trash2Icon'
              tabler='IconTrash'
              hugeicons='Delete02Icon'
              phosphor='TrashIcon'
              remixicon='RiDeleteBinLine'
            />
            Delete Account
          </Button>
        </DialogTrigger>
        <DialogContent className='sm:max-w-100'>
          <DialogHeader>
            <DialogTitle>Delete account</DialogTitle>
            <DialogDescription>
              This will permanently remove all your accounts, transactions, and saved settings. This action can&apos;t
              be undone.
            </DialogDescription>
          </DialogHeader>
          <div className='flex flex-col-reverse gap-4 sm:flex-row sm:justify-end'>
            <DialogClose asChild>
              <Button variant='outline'>Cancel</Button>
            </DialogClose>
            <Button type='button' variant='destructive' onClick={() => setIsDialogOpen(false)}>
              Delete Account
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </Field>
  )
}

const PrivacyData = () => {
  return (
    <div className='flex flex-col gap-6'>
      <div>
        <h2 className='text-lg font-semibold'>Privacy &amp; Data</h2>
        <p className='text-muted-foreground text-sm'>Control your data, sharing preferences and account lifecycle</p>
      </div>

      <FieldGroup>
        <div>
          <p className='text-sm font-medium'>Export my data</p>
          <p className='text-muted-foreground mb-3 text-xs'>Download a copy of your Finora data</p>
          <ExportDataDialog />
        </div>

        <Separator />

        <DataSharing />

        <Separator />

        <ClearData />

        <Separator />

        <ThirdPartyApps />

        <Separator />

        <DataInfo />

        <Separator />

        <DeleteAccount />
      </FieldGroup>
    </div>
  )
}

export default PrivacyData
