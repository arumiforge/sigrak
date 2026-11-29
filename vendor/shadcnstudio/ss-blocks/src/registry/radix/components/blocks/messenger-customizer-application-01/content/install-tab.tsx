'use client'

// React Imports
import { useState } from 'react'

// Third-party Imports
import { toast } from 'sonner'

// Component Imports
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

type Method = 'snippet' | 'react' | 'next'
type Audience = 'users' | 'visitors'

const METHODS: { label: string; value: Method }[] = [
  { label: 'Code snippet', value: 'snippet' },
  { label: 'React', value: 'react' },
  { label: 'Next.js', value: 'next' }
]

const AUDIENCES: { title: string; description: string; value: Audience }[] = [
  { title: 'For logged-in users', description: 'Shows names and past conversations across devices.', value: 'users' },
  {
    title: 'For anonymous visitors',
    description: 'Conversations are saved in the browser via a cookie.',
    value: 'visitors'
  }
]

const APP_ID = 'YOUR_APP_ID'

const buildSnippet = (method: Method, audience: Audience): string => {
  const withUser = audience === 'users'

  if (method === 'snippet') {
    return [
      '<script>',
      '  window.messengerSettings = {',
      `    app_id: '${APP_ID}',`,
      ...(withUser ? ['    user_id: user.id,', '    name: user.name,', '    email: user.email'] : []),
      '  }',
      '</script>',
      "<script async src='https://widget.example.com/embed.js'></script>"
    ].join('\n')
  }

  if (method === 'react') {
    return [
      "import { Messenger } from '@example/messenger-react'",
      '',
      'export function SupportWidget() {',
      '  return (',
      '    <Messenger',
      `      appId='${APP_ID}'`,
      ...(withUser ? ['      user={{ id: user.id, name: user.name, email: user.email }}'] : []),
      '    />',
      '  )',
      '}'
    ].join('\n')
  }

  return [
    "'use client'",
    '',
    "import { Messenger } from '@example/messenger-react'",
    '',
    'export function SupportWidget() {',
    `  return <Messenger appId='${APP_ID}'${withUser ? ' user={user}' : ''} />`,
    '}'
  ].join('\n')
}

const InstallTab = () => {
  const [method, setMethod] = useState<Method>('snippet')
  const [audience, setAudience] = useState<Audience>('users')
  const [copied, setCopied] = useState(false)

  const snippet = buildSnippet(method, audience)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(snippet)
      setCopied(true)
      toast.success('Snippet copied')
      setTimeout(() => setCopied(false), 1500)
    } catch {
      toast.error('Couldn’t copy — copy it manually')
    }
  }

  return (
    <div className='w-full space-y-6'>
      <Card className='shadow-none'>
        <CardHeader>
          <CardTitle className='text-sm font-semibold'>Choose how to install</CardTitle>
          <p className='text-muted-foreground text-sm'>Add the Messenger to your site or app.</p>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div className='space-y-2'>
            <Label>Framework</Label>
            <Tabs value={method} onValueChange={value => setMethod(value as Method)}>
              <TabsList className='flex-wrap'>
                {METHODS.map(item => (
                  <TabsTrigger key={item.value} value={item.value}>
                    {item.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>

          <div className='space-y-2'>
            <Label>Audience</Label>
            <RadioGroup value={audience} onValueChange={value => value && setAudience(value as Audience)}>
              {AUDIENCES.map(item => (
                <Label
                  key={item.value}
                  htmlFor={`aud-${item.value}`}
                  className='has-data-checked:border-primary has-data-checked:bg-primary/5 flex cursor-pointer items-start gap-3 rounded-lg border p-3 font-normal'
                >
                  <RadioGroupItem id={`aud-${item.value}`} value={item.value} className='mt-0.5' />
                  <span className='space-y-0.5'>
                    <span className='block text-sm font-medium'>{item.title}</span>
                    <span className='text-muted-foreground block text-xs'>{item.description}</span>
                  </span>
                </Label>
              ))}
            </RadioGroup>
          </div>
        </CardContent>
      </Card>

      <div className='space-y-2'>
        <div className='flex items-center justify-between'>
          <p className='text-sm font-medium'>Snippet</p>
          <Button variant='outline' size='sm' className='gap-2' onClick={copy}>
            {copied ? (
              <IconPlaceholder
                lucide='CheckIcon'
                tabler='IconCheck'
                hugeicons='Tick02Icon'
                phosphor='CheckIcon'
                remixicon='RiCheckLine'
                className='size-4'
              />
            ) : (
              <IconPlaceholder
                lucide='CopyIcon'
                tabler='IconCopy'
                hugeicons='CopyIcon'
                phosphor='CopyIcon'
                remixicon='RiFileCopyLine'
                className='size-4'
              />
            )}
            {copied ? 'Copied' : 'Copy code'}
          </Button>
        </div>
        <pre className='bg-muted overflow-x-auto rounded-lg border p-4 font-mono text-xs leading-relaxed'>
          <code>{snippet}</code>
        </pre>
        <p className='text-muted-foreground text-xs'>
          Representative snippet for this block. Wire it up to your own Messenger embed script.
        </p>
      </div>
    </div>
  )
}

export default InstallTab
