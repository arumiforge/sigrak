'use client'

import * as React from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { ChatBubble, type ChatBubblePage } from '@/components/ui/chat-bubble'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Field, FieldLabel } from '@/components/ui/field'
import { InputGroup, InputGroupInput, InputGroupAddon } from '@/components/ui/input-group'
import { Checkbox } from '@/components/ui/checkbox'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'

import Logo from '@/assets/svg/logo'

type ChatPageId = 'email' | 'home' | 'chat'

type ChatPages = Array<ChatBubblePage<ChatPageId>>

type FAQs = {
  question: string
  answer: string
}[]

type ChatMessage = {
  id: number
  sender: 'assistant' | 'user'
  text: string
  status?: 'Sent' | 'Read'
}

const initialChatMessages: ChatMessage[] = [
  {
    id: 1,
    sender: 'assistant',
    text: '👋 Hello! I’m your virtual assistant - here to make things easier and faster for you. You can ask me questions, get help with tasks, or just explore ideas together. What would you like to start with?'
  },
  {
    id: 2,
    sender: 'user',
    text: "Hi. I'm looking for some info about your pricing plans.",
    status: 'Read'
  },
  {
    id: 3,
    sender: 'assistant',
    text: 'Sure! We have three main plans depending on your needs basic, professional, and enterprise. Would you like me to walk you through the differences?'
  }
]

function ChatConversation({ goBack }: { goBack: () => void }) {
  const [messages, setMessages] = React.useState(initialChatMessages)
  const [draft, setDraft] = React.useState('')
  const messagesEndRef = React.useRef<HTMLDivElement>(null)

  const nextIdRef = React.useRef(initialChatMessages.reduce((max, message) => Math.max(max, message.id), 0) + 1)

  React.useEffect(() => {
    const end = messagesEndRef.current

    if (!end) {
      return
    }

    requestAnimationFrame(() => {
      const viewport = end.closest('[data-slot="scroll-area-viewport"]')

      if (viewport instanceof HTMLElement) {
        viewport.scrollTop = viewport.scrollHeight
      }
    })
  }, [messages])

  const sendMessage = () => {
    const text = draft.trim()

    if (!text) {
      return
    }

    setMessages(prev => [
      ...prev,
      {
        id: nextIdRef.current++,
        sender: 'user',
        text,
        status: 'Sent'
      }
    ])
    setDraft('')
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      sendMessage()
    }
  }

  return (
    <div className='flex h-full max-h-200 w-80 flex-col gap-2.5 overflow-hidden'>
      {/* Header */}
      <div className='text-primary-foreground bg-primary flex shrink-0 items-center justify-between gap-2 px-4 py-3'>
        <div className='flex items-center gap-1.5'>
          <Button variant='link' size='icon-sm' onClick={goBack} className='text-primary-foreground'>
            <IconPlaceholder
              lucide='ChevronLeftIcon'
              tabler='IconChevronLeft'
              hugeicons='ArrowLeft02Icon'
              phosphor='ArrowsOutSimpleIcon'
              remixicon='RiExpandDiagonalLine'
              className='size-6'
            />
          </Button>
          <div className='flex items-center gap-1'>
            <Avatar className='ring-primary/40 dark:ring-primary-foreground/40 size-7 rounded-full ring'>
              <AvatarImage src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-2.png' />
              <AvatarFallback className='rounded-full'>RI</AvatarFallback>
            </Avatar>
            <p className='text-base font-medium'>Rihana</p>
          </div>
        </div>
        <div className='flex items-center gap-1'>
          <Button variant='link' size='icon-sm' className='text-primary-foreground'>
            <IconPlaceholder
              lucide='Maximize2Icon'
              tabler='IconArrowsDiagonal'
              hugeicons='ArrowExpand01Icon'
              phosphor='FolderPlus'
              remixicon='RiExpandDiagonal2Line'
              className='size-4'
            />
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant='link' size='icon-sm' className='text-primary-foreground'>
                <IconPlaceholder
                  lucide='MoreVerticalIcon'
                  tabler='IconDots'
                  hugeicons='MoreVertical'
                  phosphor='DotsThreeVertical'
                  remixicon='RiMoreLine'
                  className='size-4'
                />
                <span className='sr-only'>More actions</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end' className='w-auto'>
              <DropdownMenuItem>View contact</DropdownMenuItem>
              <DropdownMenuItem>Search conversation</DropdownMenuItem>
              <DropdownMenuItem>Mute notifications</DropdownMenuItem>
              <DropdownMenuItem>Delete chat</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className='**:data-[slot="scroll-area-thumb"]:bg-border/60 max-h-120 min-h-0 w-80 flex-1 *:data-vertical:w-2 *:data-[slot="scroll-area-scrollbar"]:px-0'>
        <div className='space-y-7 p-4'>
          {messages.map((message, index) => (
            <div
              key={message.id}
              ref={index === messages.length - 1 ? messagesEndRef : undefined}
              className={message.sender === 'user' ? 'flex flex-col items-end gap-1' : ''}
            >
              <div
                className={
                  message.sender === 'assistant'
                    ? index === 0
                      ? 'bg-muted w-full rounded-sm px-3 py-2 text-sm'
                      : 'bg-muted max-w-xs rounded-sm px-4 py-2 text-sm'
                    : 'bg-foreground text-background max-w-60 rounded-sm px-4 py-2 text-sm'
                }
              >
                <p className={message.sender === 'assistant' ? 'text-foreground' : undefined}>{message.text}</p>
              </div>
              {message.sender === 'user' && message.status ? (
                <div className='flex justify-end'>
                  <p className='text-muted-foreground text-xs font-light'>{message.status}</p>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </ScrollArea>

      <div className='shrink-0 px-4'>
        <InputGroup className='h-auto px-4 py-3'>
          <InputGroupAddon align='inline-start' className='p-0'>
            <Button variant='link' className='text-muted-foreground hover:text-foreground size-5 p-0!'>
              <IconPlaceholder
                lucide='LinkIcon'
                tabler='IconLink'
                hugeicons='Link01Icon'
                phosphor='LinkIcon'
                remixicon='RiLinksLine'
                className='size-5'
              />
            </Button>
          </InputGroupAddon>
          <InputGroupInput
            type='text'
            placeholder='Send Message ...'
            className='h-6.5'
            value={draft}
            onChange={event => setDraft(event.target.value)}
            onKeyDown={handleKeyDown}
          />
          <InputGroupAddon align='inline-end' className='p-0'>
            <div className='flex items-center gap-2'>
              <Button variant='link' className='text-muted-foreground hover:text-foreground size-6.5 p-0!'>
                <IconPlaceholder
                  lucide='SmileIcon'
                  tabler='IconMoodSmile'
                  hugeicons='SmileIcon'
                  phosphor='SmileyIcon'
                  remixicon='RiEmotionLine'
                  className='size-6.5'
                />
              </Button>
              <Button
                variant='link'
                className={cn(
                  'hover:text-foreground size-6.5 p-0!',
                  draft.trim() ? 'text-primary' : 'text-muted-foreground'
                )}
                onClick={sendMessage}
              >
                <IconPlaceholder
                  lucide='SendIcon'
                  tabler='IconSend'
                  hugeicons='SentIcon'
                  phosphor='PaperPlaneTiltIcon'
                  remixicon='RiSendPlaneLine'
                  className='size-6.5'
                />
              </Button>
            </div>
          </InputGroupAddon>
        </InputGroup>
      </div>

      <div className='text-muted-foreground shrink-0 p-2 text-center align-middle text-xs'>
        Powered by <Logo className='inline-block size-4' />{' '}
        <a href='#' className='hover:text-primary'>
          Shadcn/Studio
        </a>
      </div>
    </div>
  )
}

const Chat = ({ faqItems }: { faqItems: FAQs }) => {
  const pages: ChatPages = [
    {
      id: 'email',
      title: '',
      icon: (
        <IconPlaceholder
          lucide='MessageCircleMoreIcon'
          tabler='IconMessageDots'
          hugeicons='BubbleChatIcon'
          phosphor='ChatCircleDotsIcon'
          remixicon='RiMessage2Line'
          className='size-6'
        />
      ),
      hideHeader: true,
      render: ({ close, goToPage }) => (
        <div className='grid gap-4 p-6'>
          <div className='flex w-full items-center justify-between'>
            <img
              src='https://cdn.shadcnstudio.com/ss-assets/logo/logo-square.png'
              className='size-8 rounded-md dark:hidden'
            />
            <img
              src='https://cdn.shadcnstudio.com/ss-assets/logo/logo-square-dark.png'
              className='hidden size-8 rounded-md dark:block'
            />
            <Button variant='ghost' size='icon' className='text-muted-foreground rounded-full' onClick={close}>
              <IconPlaceholder
                lucide='ChevronDownIcon'
                tabler='IconChevronDown'
                hugeicons='ArrowDown01Icon'
                phosphor='CaretDownIcon'
                remixicon='RiArrowDownSLine'
                className='size-6'
              />
              <span className='sr-only'>Back</span>
            </Button>
          </div>
          <p className='text-xl font-semibold'>Drop your email below so we can reach out to you!</p>
          <form onSubmit={e => e.preventDefault()}>
            {/* Email */}
            <Field className='mb-3.5'>
              <Input type='email' id='userEmail' placeholder='Enter your email' />
            </Field>

            {/* Privacy policy */}
            <Field orientation='horizontal' className='mb-8 flex items-center gap-2.5'>
              <Checkbox id='rememberMe' />
              <FieldLabel htmlFor='rememberMe'>
                <span className='text-muted-foreground text-xs'>I agree to all Term and</span>{' '}
                <a href='#' className='text-card-foreground underline underline-offset-2'>
                  privacy policy
                </a>
              </FieldLabel>
            </Field>

            <Button type='submit' className='w-full' onClick={() => goToPage('home')} size='lg'>
              Send
            </Button>
          </form>
        </div>
      )
    },
    {
      id: 'home',
      title: 'Assistant Chat',
      icon: (
        <IconPlaceholder
          lucide='ChevronUpIcon'
          tabler='IconChevronUp'
          hugeicons='ArrowUp01Icon'
          phosphor='CaretUpIcon'
          remixicon='RiArrowUpSLine'
          className='size-6'
        />
      ),
      hideHeader: true,
      render: ({ goToPage }) => (
        <div className='relative flex h-full flex-col overflow-hidden'>
          <ScrollArea className='bg-muted **:data-[slot="scroll-area-thumb"]:bg-border/60 flex h-full max-h-140 w-80 flex-col overflow-hidden *:data-vertical:w-2 *:data-[slot="scroll-area-scrollbar"]:px-0'>
            <div className='from-primary to-primary/60 z-1 flex h-55.5 flex-col justify-between bg-linear-to-br from-[1.33%] to-100% py-6'>
              <div className='flex items-center justify-between px-6'>
                <div className='flex items-center gap-2'>
                  <img
                    src='https://cdn.shadcnstudio.com/ss-assets/logo/logo-square-dark.png'
                    className='size-8 rounded-md dark:hidden'
                  />
                  <img
                    src='https://cdn.shadcnstudio.com/ss-assets/logo/logo-square.png'
                    className='hidden size-8 rounded-md dark:block'
                  />
                  <p className='text-primary-foreground text-sm'>Powered by Shadcn/Studio</p>
                </div>
                <IconPlaceholder
                  lucide='BellIcon'
                  tabler='IconBell'
                  hugeicons='Notification01Icon'
                  phosphor='BellIcon'
                  remixicon='RiNotificationLine'
                  className='text-primary-foreground size-5 cursor-pointer'
                />
              </div>
              <div className='space-y-0.5 p-6'>
                <p className='text-primary-foreground text-2xl font-semibold'>Hi there! 👋</p>
                <p className='text-primary-foreground text-sm font-medium opacity-80'>
                  AI chat powered by our team, how can we help you?
                </p>
              </div>
            </div>
            <div className='space-y-4 px-4 pb-4'>
              <Card className='-mt-8 cursor-pointer' onClick={() => goToPage('chat')}>
                <CardContent className='flex items-center justify-between'>
                  <div className='space-y-0.5'>
                    <p className='text-sm font-medium'>Chat with shadcn/studio</p>
                    <p className='text-muted-foreground max-w-50 text-xs'>
                      Have questions? shadcn/studio is here to assist you
                    </p>
                  </div>
                  <IconPlaceholder
                    lucide='SendIcon'
                    tabler='IconSend'
                    hugeicons='SentIcon'
                    phosphor='PaperPlaneTiltIcon'
                    remixicon='RiSendPlaneLine'
                    className='size-6'
                  />
                </CardContent>
              </Card>
              <Card className='cursor-pointer' onClick={() => goToPage('chat')}>
                <img src='https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/chat-bubble/image-01.png' />
                <CardContent className='space-y-1'>
                  <p className='text-base font-medium'>Chat with shadcn/studio</p>
                  <p className='text-muted-foreground text-sm'>Have questions? shadcn/studio is here to assist you</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent>
                  <Input type='text' placeholder='Search for answers' />
                </CardContent>
                <CardContent>
                  <Accordion type='single' collapsible className='w-full'>
                    {faqItems.map((item, index) => (
                      <AccordionItem key={index} value={`item-${index + 1}`}>
                        <AccordionTrigger className='items-center text-sm'>{item.question}</AccordionTrigger>
                        <AccordionContent className='text-muted-foreground'>{item.answer}</AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </CardContent>
              </Card>
            </div>
          </ScrollArea>

          <div className='bg-card sticky bottom-0 grid grid-cols-2 border-t px-4 py-2'>
            <div className='flex cursor-pointer flex-col items-center gap-1.5'>
              <IconPlaceholder
                lucide='HomeIcon'
                tabler='IconHome'
                hugeicons='Home03Icon'
                phosphor='HouseIcon'
                remixicon='RiHome4Line'
                className='size-6'
              />
              <p className='text-sm font-medium'>Home</p>
            </div>
            <div
              className='text-muted-foreground hover:text-foreground flex cursor-pointer flex-col items-center gap-1.5 transition-all duration-300'
              onClick={() => goToPage('chat')}
            >
              <IconPlaceholder
                lucide='MessageCircleMoreIcon'
                tabler='IconMessageDots'
                hugeicons='BubbleChatIcon'
                phosphor='ChatCircleDotsIcon'
                remixicon='RiMessage2Line'
                className='size-6'
              />
              <p className='text-sm font-medium'>Chat</p>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'chat',
      title: 'Rihana',
      icon: (
        <IconPlaceholder
          lucide='XIcon'
          tabler='IconX'
          hugeicons='Cancel01Icon'
          phosphor='XIcon'
          remixicon='RiCloseLine'
          className='size-6'
        />
      ),
      hideHeader: true,
      render: ({ goBack }) => <ChatConversation goBack={goBack} />
    }
  ]

  return (
    <div className='mt-180 px-4 py-8 sm:px-6 sm:py-16 lg:px-8 lg:py-24'>
      <div className='mx-auto flex max-w-7xl justify-end px-4 sm:justify-center sm:px-8'>
        <ChatBubble
          pages={pages}
          initialPage='email'
          triggerLabel='Chat bubble'
          triggerClassName='rounded-full size-11'
        />
      </div>
    </div>
  )
}

export default Chat
