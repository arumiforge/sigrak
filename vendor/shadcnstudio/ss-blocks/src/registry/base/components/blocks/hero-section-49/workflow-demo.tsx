'use client'

// React Imports
import { useCallback, useEffect, useRef, useState } from 'react'
import type { ComponentType, CSSProperties, ReactNode, SVGProps } from 'react'

// Third-party Imports
import { useReducedMotion } from 'motion/react'

// Util Imports
import { cn } from '@/lib/utils'

// Type Imports
import type { AgentId, AgentType } from '@/components/shadcn-studio/blocks/hero-section-49/data'

// Component Imports
import { Badge } from '@/components/ui/badge'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { FoldMark } from '@/components/shadcn-studio/blocks/hero-section-49/header'

// Config Imports
import {
  AGENTS,
  CUT_EDGE,
  CUT_OUTLINE,
  EDGE_FADE,
  FLOW,
  MONO,
  MOTION,
  SPLASH,
  WORKFLOW
} from '@/components/shadcn-studio/blocks/hero-section-49/data'

// The models' marks, single colour so each can be tinted with its own. Names and marks belong to their owners
const ChatgptLogo = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox='0 0 24 24' fill='currentColor' aria-hidden {...props}>
    <path d='M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z' />
  </svg>
)

const ClaudeLogo = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox='0 0 24 24' fill='currentColor' aria-hidden {...props}>
    <path d='m4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z' />
  </svg>
)

const GeminiLogo = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox='0 0 24 24' fill='currentColor' aria-hidden {...props}>
    <path d='M11.04 19.32Q12 21.51 12 24q0-2.49.93-4.68.96-2.19 2.58-3.81t3.81-2.55Q21.51 12 24 12q-2.49 0-4.68-.93a12.3 12.3 0 0 1-3.81-2.58 12.3 12.3 0 0 1-2.58-3.81Q12 2.49 12 0q0 2.49-.96 4.68-.93 2.19-2.55 3.81a12.3 12.3 0 0 1-3.81 2.58Q2.49 12 0 12q2.49 0 4.68.96 2.19.93 3.81 2.55t2.55 3.81' />
  </svg>
)

const CopilotLogo = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox='0 0 24 24' fill='currentColor' aria-hidden {...props}>
    <path d='M23.922 16.997C23.061 18.492 18.063 22.02 12 22.02 5.937 22.02.939 18.492.078 16.997A.641.641 0 0 1 0 16.741v-2.869a.883.883 0 0 1 .053-.22c.372-.935 1.347-2.292 2.605-2.656.167-.429.414-1.055.644-1.517a10.098 10.098 0 0 1-.052-1.086c0-1.331.282-2.499 1.132-3.368.397-.406.89-.717 1.474-.952C7.255 2.937 9.248 1.98 11.978 1.98c2.731 0 4.767.957 6.166 2.093.584.235 1.077.546 1.474.952.85.869 1.132 2.037 1.132 3.368 0 .368-.014.733-.052 1.086.23.462.477 1.088.644 1.517 1.258.364 2.233 1.721 2.605 2.656a.841.841 0 0 1 .053.22v2.869a.641.641 0 0 1-.078.256Zm-11.75-5.992h-.344a4.359 4.359 0 0 1-.355.508c-.77.947-1.918 1.492-3.508 1.492-1.725 0-2.989-.359-3.782-1.259a2.137 2.137 0 0 1-.085-.104L4 11.746v6.585c1.435.779 4.514 2.179 8 2.179 3.486 0 6.565-1.4 8-2.179v-6.585l-.098-.104s-.033.045-.085.104c-.793.9-2.057 1.259-3.782 1.259-1.59 0-2.738-.545-3.508-1.492a4.359 4.359 0 0 1-.355-.508Zm2.328 3.25c.549 0 1 .451 1 1v2c0 .549-.451 1-1 1-.549 0-1-.451-1-1v-2c0-.549.451-1 1-1Zm-5 0c.549 0 1 .451 1 1v2c0 .549-.451 1-1 1-.549 0-1-.451-1-1v-2c0-.549.451-1 1-1Zm3.313-6.185c.136 1.057.403 1.913.878 2.497.442.544 1.134.938 2.344.938 1.573 0 2.292-.337 2.657-.751.384-.435.558-1.15.558-2.361 0-1.14-.243-1.847-.705-2.319-.477-.488-1.319-.862-2.824-1.025-1.487-.161-2.192.138-2.533.529-.269.307-.437.808-.438 1.578v.021c0 .265.021.562.063.893Zm-1.626 0c.042-.331.063-.628.063-.894v-.02c-.001-.77-.169-1.271-.438-1.578-.341-.391-1.046-.69-2.533-.529-1.505.163-2.347.537-2.824 1.025-.462.472-.705 1.179-.705 2.319 0 1.211.175 1.926.558 2.361.365.414 1.084.751 2.657.751 1.21 0 1.902-.394 2.344-.938.475-.584.742-1.44.878-2.497Z' />
  </svg>
)

const PerplexityLogo = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox='0 0 24 24' fill='currentColor' aria-hidden {...props}>
    <path d='M22.3977 7.0896h-2.3106V.0676l-7.5094 6.3542V.1577h-1.1554v6.1966L4.4904 0v7.0896H1.6023v10.3976h2.8882V24l6.932-6.3591v6.2005h1.1554v-6.0469l6.9318 6.1807v-6.4879h2.8882V7.0896zm-3.4657-4.531v4.531h-5.355l5.355-4.531zm-13.2862.0676 4.8691 4.4634H5.6458V2.6262zM2.7576 16.332V8.245h7.8476l-6.1149 6.1147v1.9723H2.7576zm2.8882 5.0404v-3.8852h.0001v-2.6488l5.7763-5.7764v7.0111l-5.7764 5.2993zm12.7086.0248-5.7766-5.1509V9.0618l5.7766 5.7766v6.5588zm2.8882-5.0652h-1.733v-1.9723L13.3948 8.245h7.8478v8.087z' />
  </svg>
)

const MistralLogo = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox='0 0 24 24' fill='currentColor' aria-hidden {...props}>
    <path d='M17.143 3.429v3.428h-3.429v3.429h-3.428V6.857H6.857V3.43H3.43v13.714H0v3.428h10.286v-3.428H6.857v-3.429h3.429v3.429h3.429v-3.429h3.428v3.429h-3.428v3.428H24v-3.428h-3.43V3.429z' />
  </svg>
)

const LOGOS: Record<AgentId, ComponentType<SVGProps<SVGSVGElement>>> = {
  chatgpt: ChatgptLogo,
  claude: ClaudeLogo,
  gemini: GeminiLogo,
  copilot: CopilotLogo,
  perplexity: PerplexityLogo,
  mistral: MistralLogo
}

const STEPS = WORKFLOW.steps
const LAST = STEPS.length - 1

const agentOf = (id: AgentId) => AGENTS.find(agent => agent.id === id) as AgentType

type PhaseType = 'idle' | 'activate' | 'toHub' | 'hub' | 'toWorkspace' | 'reveal' | 'settle' | 'rest' | 'clear'

type RunType = {
  step: number
  phase: PhaseType

  // Counts every change, so the packets and reveals that belong to one moment remount fresh
  seq: number
}

type SectionStateType = 'empty' | 'next' | 'incoming' | 'filling' | 'done' | 'clearing'

const durationOf = (run: RunType) => (run.phase === 'idle' ? SPLASH.reveal + MOTION.flowDelay + 1.1 : FLOW[run.phase])

const advance = (run: RunType): RunType => {
  const at = (step: number, phase: PhaseType): RunType => ({ ...run, step, phase, seq: run.seq + 1 })

  switch (run.phase) {
    case 'idle':
      return at(0, 'activate')
    case 'activate':
      return at(run.step, 'toHub')
    case 'toHub':
      return at(run.step, 'hub')
    case 'hub':
      return at(run.step, 'toWorkspace')
    case 'toWorkspace':
      return at(run.step, 'reveal')
    case 'reveal':
      return at(run.step, 'settle')
    case 'settle':
      return run.step < LAST ? at(run.step + 1, 'activate') : at(LAST, 'rest')
    case 'rest':
      return at(0, 'clear')
    case 'clear':
      return at(0, 'toHub')
    default:
      return at(0, 'activate')
  }
}

// Clearing the page doubles as the first model's activation, so the next run starts as the last one fades
const BEFORE_HUB: PhaseType[] = ['clear', 'activate', 'toHub']
const WORKING: PhaseType[] = ['clear', 'activate', 'toHub', 'hub', 'toWorkspace', 'reveal']

type PathsType = { toHub: string[]; toWorkspace: string[]; trunk: string; pins: number[][] }

const trace = ([x1, y1]: number[], lane: number, [x2, y2]: number[]) => {
  const dy = y2 - y1

  if (Math.abs(dy) < 1) return `M${x1.toFixed(1)} ${y1.toFixed(1)}H${x2.toFixed(1)}`

  const r = Math.min(8, Math.abs(dy) / 2)
  const s = Math.sign(dy)
  const f = (n: number) => n.toFixed(1)

  return `M${f(x1)} ${f(y1)}H${f(lane - r)}Q${f(lane)} ${f(y1)} ${f(lane)} ${f(y1 + s * r)}V${f(y2 - s * r)}Q${f(lane)} ${f(y2)} ${f(lane + r)} ${f(y2)}H${f(x2)}`
}

const LINE = 'fill-none [stroke-width:1.2] [transition:stroke_0.35s_ease,stroke-width_0.35s_ease]'
const LINE_REST = '[stroke:rgb(22_19_15/0.2)]'
const LINE_TRUNK = '[stroke:color-mix(in_srgb,var(--primary)_28%,transparent)] [stroke-dasharray:2_5]'
const LINE_DONE = '[stroke:color-mix(in_srgb,var(--sf-tint)_48%,transparent)]'
const LINE_OUT = '[stroke:color-mix(in_srgb,var(--sf-tint)_30%,transparent)]'
const LINE_LIVE = '[stroke:color-mix(in_srgb,var(--sf-tint)_40%,transparent)] [stroke-width:1.5]'

const PIN =
  '[fill:var(--background)] [stroke:rgb(22_19_15/0.35)] [stroke-width:1.2] [transition:fill_0.35s_ease,stroke_0.35s_ease] not-data-[state=idle]:[fill:var(--sf-tint)] not-data-[state=idle]:[stroke:var(--sf-tint)]'

const BEAM = 'fill-none [stroke:var(--sf-tint)]'
const TAIL = `${BEAM} [stroke-width:2.5] [stroke-opacity:0.45] [stroke-dasharray:0.2_3]`
const HEAD = `${BEAM} [stroke-width:3] [stroke-linecap:round] [stroke-dasharray:0.06_3]`

const TAIL_IN = 'animate-[sf-beam-tail_var(--sf-to-hub)_cubic-bezier(0.3,0.1,0.7,0.9)_both]'
const HEAD_IN = 'animate-[sf-beam-head_var(--sf-to-hub)_cubic-bezier(0.3,0.1,0.7,0.9)_both]'
const TAIL_OUT = 'animate-[sf-beam-tail_var(--sf-to-ws)_cubic-bezier(0.3,0.1,0.7,0.9)_both]'
const HEAD_OUT = 'animate-[sf-beam-head_var(--sf-to-ws)_cubic-bezier(0.3,0.1,0.7,0.9)_both]'

const AGENT =
  'group/agent grid h-[100px] cursor-default grid-cols-[auto_auto] grid-rows-[auto_auto] content-center justify-between gap-y-[9px] px-[13px] [--sf-cut:10px] [--sf-edge:rgb(22_19_15/0.12)] [--sf-face:var(--card)] [transition:scale_0.3s_var(--sf-ease),background-color_0.3s_ease] data-[state=active]:scale-[1.04] data-[state=active]:[--sf-edge:color-mix(in_srgb,var(--sf-tint)_65%,transparent)] data-[state=active]:[--sf-face:color-mix(in_srgb,var(--sf-tint)_10%,var(--card))] max-lg:h-[52px] max-lg:grid-cols-[auto_minmax(0,1fr)] max-lg:grid-rows-none max-lg:items-center max-lg:justify-stretch max-lg:gap-x-2.5 max-lg:px-2.5'

const AGENT_STATE =
  'col-start-2 row-start-1 grid size-4 place-items-center self-center rounded-full text-[#0a0b0f] [transition:background-color_0.3s_ease] group-data-[state=idle]/agent:w-auto group-data-[state=idle]/agent:font-[family-name:"Geist_Mono",ui-monospace,SFMono-Regular,Menlo,monospace] group-data-[state=idle]/agent:text-[10.5px] group-data-[state=idle]/agent:tracking-[0.06em] group-data-[state=idle]/agent:text-foreground/40 group-data-[state=done]/agent:bg-(color:--sf-tint) group-data-[state=active]/agent:animate-[sf-blink_1.1s_ease-in-out_infinite] group-data-[state=active]/agent:bg-(color:--sf-tint) group-data-[state=active]/agent:shadow-[0_0_0_4px_color-mix(in_srgb,var(--sf-tint)_22%,transparent)] max-lg:hidden'

const SLOT =
  'group/slot relative rounded-[6px] [transition:box-shadow_0.4s_ease,opacity_var(--sf-clear)_ease] data-[fresh]:animate-[sf-flow-done_0.9s_ease-out] data-[state=clearing]:opacity-0'

const WIRE =
  'absolute inset-0 block overflow-hidden rounded-[inherit] bg-[var(--wire-rest,var(--wire))] group-data-[state=incoming]/slot:animate-[sf-blink_0.8s_ease-in-out_infinite] group-data-[state=incoming]/slot:bg-[color-mix(in_srgb,var(--sf-tint)_12%,var(--wire))]'

const TAG = `absolute top-[7px] left-2 text-[8.5px] tracking-[0.08em] whitespace-nowrap text-[#a7a7b1] uppercase ${MONO} group-data-[state=incoming]/slot:[color:color-mix(in_srgb,var(--sf-tint)_70%,#16151a)] group-data-[state=next]/slot:[color:color-mix(in_srgb,var(--sf-tint)_70%,#16151a)]`

const SELECT =
  'pointer-events-none absolute inset-0 z-3 animate-[sf-fade-in_0.25s_ease_both] rounded-[inherit] border-[1.5px] border-primary before:absolute before:-top-[3.5px] before:-left-[3.5px] before:size-1.5 before:border-[1.5px] before:border-primary before:bg-white after:absolute after:-right-[3.5px] after:-bottom-[3.5px] after:size-1.5 after:border-[1.5px] after:border-primary after:bg-white'

const SELECT_TAG = `absolute top-1.5 right-1.5 rounded-[3px] bg-primary px-1.5 py-0.5 text-[8.5px] tracking-[0.06em] text-white uppercase ${MONO}`

const POP = 'group-data-[live]/live:animate-[sf-sc-pop_0.55s_var(--sf-ease)_calc(var(--sf-n,0)_*_0.16s)_both]'

const ACCENT =
  'text-(color:--sc-accent) [transition:color_0.8s_ease] group-data-[animated]/sc:animate-[sf-sc-shimmer_3.2s_ease-in-out_infinite] group-data-[animated]/sc:bg-clip-text group-data-[animated]/sc:text-transparent group-data-[animated]/sc:bg-[linear-gradient(100deg,var(--sc-accent)_30%,#9aa6ff_50%,var(--sc-accent)_70%)] group-data-[animated]/sc:bg-size-[250%_100%]'

// anchor: the step's data travels to one anchor part when it fills two
type SlotOptions = {
  anchor?: boolean
  tagClass?: string
  wireClass?: string

  scan?: boolean
}

const WorkflowDemo = () => {
  const [run, setRun] = useState<RunType>({ step: 0, phase: 'idle', seq: 0 })
  const [paths, setPaths] = useState<PathsType | null>(null)

  const rootRef = useRef<HTMLDivElement>(null)
  const hubRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const agentRefs = useRef<(HTMLLIElement | null)[]>([])
  const slotRefs = useRef<(HTMLDivElement | null)[]>([])
  const visibleRef = useRef(true)

  const [mounted, setMounted] = useState(false)

  const reduceMotion = useReducedMotion()

  // The server can't know the visitor's motion setting, so the first client render must match it; the finished state follows
  const shown: RunType = mounted && reduceMotion ? { step: LAST, phase: 'rest', seq: 0 } : run

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (reduceMotion) return

    let timer = 0

    const wait = (seconds: number) => {
      timer = window.setTimeout(() => {
        // Off screen the sequence holds where it is and checks again shortly
        if (!visibleRef.current || document.hidden) {
          wait(0.4)

          return
        }

        setRun(current => (current.seq === run.seq ? advance(current) : current))
      }, seconds * 1000)
    }

    wait(durationOf(run))

    return () => window.clearTimeout(timer)
  }, [run, reduceMotion])

  useEffect(() => {
    const node = rootRef.current

    if (!node) return

    // It plays while at least a quarter of it is on screen, so the peek below the fold already shows it working
    const observer = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.intersectionRatio >= 0.25
      },
      { threshold: [0, 0.25, 0.5] }
    )

    observer.observe(node)

    return () => observer.disconnect()
  }, [])

  const measure = useCallback(() => {
    const root = rootRef.current
    const hub = hubRef.current
    const frame = frameRef.current

    if (!root || !hub || !frame || window.innerWidth < 1024) {
      setPaths(null)

      return
    }

    // The demo may be zoomed to fit; the routes are drawn inside it, so screen measurements are scaled back to its own px
    const zoom = parseFloat(getComputedStyle(root).zoom) || 1
    const base = root.getBoundingClientRect()
    const local = (x: number, y: number) => [(x - base.left) / zoom, (y - base.top) / zoom]
    const hubBox = hub.getBoundingClientRect()
    const frameBox = frame.getBoundingClientRect()
    const hubOut = local(hubBox.right, hubBox.top + hubBox.height / 2)
    const boxes = agentRefs.current.map(node => node?.getBoundingClientRect())
    const edge = Math.max(...boxes.map(box => box?.right ?? 0))

    const starts = boxes.map(box => {
      if (!box) return null

      const inner = box.right >= edge - 1

      return local(edge, box.top + box.height / 2 + (inner ? -9 : 9) * zoom)
    })

    const order = starts
      .map((start, i) => ({ i, y: start?.[1] ?? 0 }))
      .sort((a, b) => a.y - b.y)
      .map(({ i }) => i)

    const port = (i: number) => {
      const rank = order.indexOf(i) / Math.max(order.length - 1, 1)

      return local(hubBox.left, hubBox.top + hubBox.height * (0.24 + 0.52 * rank))
    }

    const hubLeft = local(hubBox.left, 0)[0]
    const room = hubLeft - local(edge, 0)[0]
    const step = Math.max(3, Math.min(9, (room - 24) / 4))
    const nearest = hubLeft - Math.min(26, room * 0.3)
    const down = order.filter(i => (starts[i]?.[1] ?? 0) < port(i)[1] - 1)
    const up = order.filter(i => (starts[i]?.[1] ?? 0) > port(i)[1] + 1).reverse()

    const lane = (i: number) => {
      const rank = down.includes(i) ? down.indexOf(i) : up.indexOf(i)

      return nearest - Math.max(rank, 0) * step
    }

    const frameLeft = local(frameBox.left, 0)[0] + 1
    const midway = (hubOut[0] + frameLeft) / 2

    setPaths({
      toHub: starts.map((start, i) => (start ? trace(start, lane(i), [port(i)[0] - 1, port(i)[1]]) : '')),
      toWorkspace: slotRefs.current.map(node => {
        const box = node?.getBoundingClientRect()
        const end = box ? local(frameBox.left, box.top + Math.min(box.height / 2, 34 * zoom)) : hubOut

        return trace(hubOut, midway, [frameLeft, end[1]])
      }),

      trunk: trace(hubOut, midway, [frameLeft, hubOut[1]]),
      pins: starts.map(start => start ?? [0, 0])
    })
  }, [])

  /**
   * From laptop up the demo spans the container, so the models line up with the navbar's logo and the screen with its
   * button; the extra width goes to the space around the hub. It zooms as one piece when the room under the heading is
   * smaller than its own size, never past it, so the whole hero fits one screen with no scroll; the routes are measured
   * again once it has
   */
  useEffect(() => {
    const root = rootRef.current
    const zone = root?.parentElement

    if (!root || !zone) return

    const fit = () => {
      root.style.removeProperty('width')

      if (window.innerWidth < 1024) {
        root.style.removeProperty('zoom')

        return
      }

      const zoom = parseFloat(getComputedStyle(root).zoom) || 1
      const box = root.getBoundingClientRect()
      const least = box.width / zoom
      const next = Math.min(1, zone.clientWidth / least, zone.clientHeight / (box.height / zoom))

      root.style.zoom = next.toFixed(3)
      root.style.width = `${Math.max(least, zone.clientWidth / next).toFixed(1)}px`
      measure()
    }

    const observer = new ResizeObserver(fit)

    observer.observe(zone)
    document.fonts?.ready.then(fit)

    return () => observer.disconnect()
  }, [measure])

  useEffect(() => {
    const root = rootRef.current

    if (!root) return

    const observer = new ResizeObserver(measure)
    const parts = [root, hubRef.current, frameRef.current, ...agentRefs.current]

    parts.forEach(node => {
      if (node) observer.observe(node)
    })
    window.addEventListener('resize', measure)
    document.fonts?.ready.then(measure)

    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [measure])

  const agentState = (index: number) => {
    if (shown.phase === 'idle') return 'idle'
    if (index === shown.step && WORKING.includes(shown.phase)) return 'active'

    if (index < shown.step || shown.phase === 'rest' || (index === shown.step && shown.phase === 'settle')) {
      return 'done'
    }

    return 'idle'
  }

  const sectionState = (index: number): SectionStateType => {
    if (shown.phase === 'idle') return 'empty'
    if (shown.phase === 'clear') return 'clearing'
    if (shown.phase === 'rest' || index < shown.step) return 'done'
    if (index > shown.step) return 'empty'
    if (shown.phase === 'reveal') return 'filling'
    if (shown.phase === 'settle') return 'done'

    return shown.phase === 'toWorkspace' ? 'incoming' : 'next'
  }

  const doneCount = STEPS.filter((_, i) => sectionState(i) === 'done').length
  const hasContent = (index: number) => ['filling', 'done', 'clearing'].includes(sectionState(index))

  const isBranded = hasContent(0)
  const isAnimated = hasContent(1)

  const slot = (
    index: number,
    className: string,
    label: string,
    content: ReactNode,
    { anchor = true, tagClass, wireClass, scan = false }: SlotOptions = {}
  ) => {
    const state = sectionState(index)
    const agent = agentOf(STEPS[index].agent)
    const isSelected = state === 'next' || state === 'incoming' || state === 'filling'

    return (
      <div
        ref={
          anchor
            ? node => {
                slotRefs.current[index] = node
              }
            : undefined
        }
        className={cn(SLOT, className)}
        data-state={state}
        data-filled={hasContent(index) || undefined}
        data-fresh={(index === shown.step && shown.phase === 'settle') || undefined}
        style={{ '--sf-tint': agent.tint } as CSSProperties}
      >
        {hasContent(index) ? (
          <span
            key={state === 'filling' ? `live-${shown.seq}` : 'still'}
            className='group/live contents'
            data-live={state === 'filling' || undefined}
          >
            {content}
          </span>
        ) : (
          <span className={cn(WIRE, wireClass)} aria-hidden>
            <span className={cn(TAG, tagClass)}>{`${agent.name} · ${label}`}</span>
          </span>
        )}
        {scan && state === 'filling' && (
          <span className='absolute inset-x-0 top-0 h-[30%] animate-[sf-sc-scan_var(--sf-reveal)_ease-in-out_both] bg-[linear-gradient(transparent,color-mix(in_srgb,var(--sf-tint)_40%,transparent),transparent)]' />
        )}
        {isSelected && (
          <span className={SELECT} aria-hidden>
            <span className={SELECT_TAG}>{agent.name}</span>
          </span>
        )}
      </div>
    )
  }

  const working = WORKING.includes(shown.phase) ? agentOf(STEPS[shown.step].agent) : null

  const cells = STEPS.map((item, i) => {
    const agent = agentOf(item.agent)
    const Logo = LOGOS[agent.id]
    const state = agentState(i)

    return (
      <li
        key={agent.id}
        ref={node => {
          agentRefs.current[i] = node
        }}
        className={cn(CUT_OUTLINE, AGENT)}
        data-state={state}
        style={{ '--sf-tint': agent.tint, '--sf-i': i } as CSSProperties}
      >
        <span className='bg-card grid size-[38px] place-items-center rounded-full border border-[color-mix(in_srgb,var(--sf-tint)_40%,transparent)] max-lg:size-[30px]'>
          <Logo className='size-[52%]' fill={agent.tint} />
        </span>
        <span className='col-span-full flex min-w-0 flex-col gap-0.5 max-lg:col-auto'>
          <span className='text-[14.5px] font-semibold tracking-[-0.01em]'>{agent.name}</span>
          <span className='text-muted-foreground overflow-hidden text-[11.5px] leading-[1.3] text-ellipsis whitespace-nowrap max-lg:hidden'>
            {agent.role}
          </span>
        </span>
        <span className={AGENT_STATE} aria-hidden>
          {state === 'done' ? (
            <IconPlaceholder
              lucide='CheckIcon'
              tabler='IconCheck'
              hugeicons='Tick02Icon'
              phosphor='CheckIcon'
              remixicon='RiCheckLine'
              className='size-2.5'
              strokeWidth={3}
            />
          ) : (
            state === 'idle' && `0${i + 1}`
          )}
        </span>
      </li>
    )
  })

  const hubZone = (
    <div
      className='relative z-1 grid place-items-center [filter:drop-shadow(0_8px_18px_rgb(22_19_15/0.08))] [--sf-hub:48px] max-lg:h-16 lg:[--sf-hub:76px]'
      aria-hidden
    >
      {shown.phase === 'hub' && (
        <span
          key={`ack-${shown.seq}`}
          className='pointer-events-none absolute top-1/2 left-1/2 aspect-square w-[calc(var(--sf-hub)_*_1.8)] -translate-x-1/2 -translate-y-1/2 animate-[sf-flow-ack_0.6s_ease-out_both] rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--sf-tint,var(--sf-accent-pale))_75%,transparent),transparent)]'
          style={{ '--sf-tint': agentOf(STEPS[shown.step].agent).tint } as CSSProperties}
        />
      )}
      {shown.phase === 'rest' && (
        <span
          key={`sync-${shown.seq}`}
          className='pointer-events-none absolute top-1/2 left-1/2 aspect-square w-[calc(var(--sf-hub)_*_1.4)] -translate-x-1/2 -translate-y-1/2 animate-[sf-flow-sync_1.4s_ease-out_both] rounded-full border-[1.5px] border-[var(--sf-accent-soft)]'
        />
      )}
      <div
        ref={hubRef}
        data-clear
        className={cn(
          CUT_OUTLINE,
          EDGE_FADE,
          'relative grid aspect-square w-(--sf-hub) place-items-center [--sf-cut:14px] [--sf-edge:var(--primary)] [--sf-face:var(--card)]'
        )}
        aria-hidden
      >
        <FoldMark className='relative size-[50%]' />
      </div>
    </div>
  )

  const screen = (
    <div
      ref={frameRef}
      data-clear
      className={cn(
        CUT_EDGE,
        EDGE_FADE,
        'text-foreground relative z-1 flex flex-col overflow-hidden [--sf-cut:18px] [--sf-edge:rgb(22_19_15/0.16)] before:[background:radial-gradient(rgb(22_19_15/0.13)_1px,transparent_1.2px)_0_0/14px_14px,#ece7de] lg:h-full'
      )}
      role='img'
      aria-label={`The ${WORKFLOW.brand} landing page, designed in turn by six AI models through Sixfold`}
    >
      <div className='flex h-[38px] min-h-[34px] items-center gap-3 bg-[#16130f] px-3.5 whitespace-nowrap text-[#f4efe4] [--muted-foreground:#a39b8f]'>
        <span className='flex gap-[5px]' aria-hidden>
          <span className='size-[9px] rounded-full bg-[#3a342d]' />
          <span className='size-[9px] rounded-full bg-[#3a342d]' />
          <span className='size-[9px] rounded-full bg-[#3a342d]' />
        </span>
        <span className='text-muted-foreground inline-flex h-6 items-center gap-1.5 rounded-full bg-[#26221d] px-3 text-[12px] max-[560px]:hidden'>
          <IconPlaceholder
            lucide='LockIcon'
            tabler='IconLock'
            hugeicons='SquareLock02Icon'
            phosphor='LockIcon'
            remixicon='RiLockLine'
            className='size-3'
            aria-hidden
          />
          {WORKFLOW.url}
        </span>

        <span className='ml-auto flex gap-[3px] max-[560px]:hidden' aria-hidden>
          {STEPS.map((item, i) => (
            <span
              key={item.agent}
              data-on={sectionState(i) === 'done' || undefined}
              className='h-1 w-3.5 rounded-[2px] bg-[#3a342d] [transition:background-color_0.5s_ease] data-[on]:bg-(color:--sf-tint)'
              style={{ '--sf-tint': agentOf(item.agent).tint } as CSSProperties}
            />
          ))}
        </span>
        <Badge
          variant='ghost'
          className={cn(
            'h-auto gap-[7px] overflow-visible rounded-full border border-[color-mix(in_srgb,var(--sf-tint)_32%,transparent)] bg-[color-mix(in_srgb,var(--sf-tint)_11%,transparent)] px-2.5 py-[3px] text-[10.5px] leading-[1.5] font-normal tracking-[0.05em] [color:color-mix(in_srgb,var(--sf-tint)_70%,#fff)] uppercase [transition:color_0.35s_ease,background-color_0.35s_ease,border-color_0.35s_ease] max-[560px]:text-[9.5px]',
            MONO
          )}
          style={
            {
              '--sf-tint': working ? working.tint : shown.phase === 'rest' ? '#6fd3a0' : 'var(--primary)'
            } as CSSProperties
          }
        >
          <span className='size-1.5 rounded-full bg-(color:--sf-tint)' aria-hidden />
          {shown.phase === 'rest'
            ? WORKFLOW.published
            : working
              ? `${working.name} · ${STEPS[shown.step].makes}`
              : `Draft · ${doneCount} of ${STEPS.length}`}
        </Badge>
      </div>

      <div
        data-branded={isBranded || undefined}
        data-animated={isAnimated || undefined}
        className='group/sc relative mt-3 mr-3.5 mb-3.5 ml-3.5 flex min-h-0 flex-1 flex-col gap-3.5 overflow-hidden rounded-[6px] bg-white px-[18px] py-4 text-(color:--sc-ink) shadow-[0_1px_2px_rgb(22_19_15/0.1),0_10px_28px_-14px_rgb(22_19_15/0.22)] [--sc-accent:#c4c4cc] [--sc-body:#6c6c76] [--sc-ink:#16151a] [--sc-line:#e6e6eb] [--sc-on-accent:#ffffff] [--wire:#f2f2f5] data-[branded]:[--sc-accent:#4b5bd6]'
      >
        {sectionState(1) === 'filling' && (
          <span
            key={`sweep-${shown.seq}`}
            className='pointer-events-none absolute inset-0 animate-[sf-sc-sweep_var(--sf-reveal)_ease-in-out_both] [background:linear-gradient(100deg,transparent_30%,color-mix(in_srgb,var(--sc-accent)_14%,transparent)_50%,transparent_70%)_0_0/250%_100%]'
          />
        )}

        <div className='flex h-[26px] items-center gap-[9px]'>
          <span
            className='size-4 rounded-[5px] bg-(color:--sc-accent) [transition:background-color_0.8s_ease]'
            aria-hidden
          />
          <span className='text-[13px] font-semibold'>{WORKFLOW.brand}</span>
          <span className='ml-3.5 flex gap-2.5 max-lg:hidden' aria-hidden>
            <span className='h-1.5 w-[34px] rounded-[3px] bg-(color:--sc-line)' />
            <span className='h-1.5 w-[34px] rounded-[3px] bg-(color:--sc-line)' />
            <span className='h-1.5 w-[34px] rounded-[3px] bg-(color:--sc-line)' />
          </span>
          {slot(
            5,
            `ml-auto flex h-6 min-w-[170px] items-center gap-[7px] rounded-full px-2.5 text-[10.5px] tracking-[0.06em] text-(color:--sc-body) data-[filled]:border data-[filled]:border-(color:--sc-line) max-[560px]:min-w-0 ${MONO}`,
            'Languages',
            <>
              <IconPlaceholder
                lucide='GlobeIcon'
                tabler='IconWorld'
                hugeicons='Globe02Icon'
                phosphor='GlobeIcon'
                remixicon='RiGlobalLine'
                className='size-3'
                aria-hidden
              />
              {WORKFLOW.languages.map((code, n) => (
                <span
                  key={code}
                  className={cn(POP, n === 0 && 'text-(color:--sc-ink)', n >= 2 && 'max-[560px]:hidden')}
                  style={{ '--sf-n': n } as CSSProperties}
                >
                  {code}
                </span>
              ))}
              <span
                className={cn(POP, 'text-[#a7a7b1] max-[560px]:hidden')}
                style={{ '--sf-n': WORKFLOW.languages.length } as CSSProperties}
              >
                +4
              </span>
            </>,
            { tagClass: 'top-1/2 -translate-y-1/2 max-[560px]:hidden' }
          )}
        </div>

        <div className='grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] gap-[18px] max-[560px]:grid-cols-[minmax(0,1fr)]'>
          <div className='flex flex-col justify-center gap-4'>
            {slot(
              0,
              'min-h-[62px]',
              'Headline',
              <p className='flex flex-col text-[24px] leading-[1.12] font-semibold tracking-[-0.025em]'>
                {WORKFLOW.headline.map((line, n) => (
                  <span
                    key={line}
                    className={cn(POP, n === WORKFLOW.headline.length - 1 && ACCENT)}
                    style={{ '--sf-n': n } as CSSProperties}
                  >
                    {line}
                  </span>
                ))}
              </p>,
              { anchor: false }
            )}

            {slot(
              1,
              'min-h-[56px]',
              'Copy',
              <p className={cn(POP, 'text-[12.5px] leading-[1.5] text-(color:--sc-body)')}>{WORKFLOW.copy}</p>
            )}
            {slot(
              4,
              'flex h-[34px] gap-2',
              'Sign-up form',
              <>
                <span
                  className={cn(
                    POP,
                    'flex flex-1 items-center rounded-lg border border-(color:--sc-line) bg-[#f8f8fa] px-3 text-[12.5px] text-[#9a9aa5]'
                  )}
                >
                  {WORKFLOW.email}
                </span>
                <span
                  className={cn(
                    POP,
                    'relative flex items-center overflow-hidden rounded-lg bg-(color:--sc-accent) px-4 text-[13px] font-semibold whitespace-nowrap text-(color:--sc-on-accent) [transition:background-color_0.8s_ease,color_0.8s_ease] group-data-[animated]/sc:after:absolute group-data-[animated]/sc:after:inset-0 group-data-[animated]/sc:after:animate-[sf-sc-shine_3s_ease-in-out_infinite] group-data-[animated]/sc:after:[background:linear-gradient(100deg,transparent_30%,rgb(255_255_255/0.4)_50%,transparent_70%)]'
                  )}
                  style={{ '--sf-n': 1.5 } as CSSProperties}
                >
                  {WORKFLOW.button}
                </span>
              </>
            )}
          </div>
          <div className='relative min-h-0 max-[560px]:order-first max-[560px]:h-40'>
            {slot(
              0,
              'h-full overflow-hidden rounded-[10px]',
              'Hero image',
              <ScreenArt generating={sectionState(0) === 'filling'} />,
              {
                scan: true
              }
            )}
            {slot(
              2,
              'absolute bottom-3 left-3 z-2 h-[90px] w-[158px] overflow-hidden rounded-lg data-[filled]:shadow-[0_12px_26px_-10px_rgb(22_19_15/0.5)] max-[560px]:h-[74px] max-[560px]:w-[130px]',
              'Video',
              <>
                <span
                  className={cn(
                    POP,
                    'absolute inset-0 animate-[sf-sc-footage_6s_ease-in-out_infinite_alternate] [background:radial-gradient(60%_80%_at_30%_40%,color-mix(in_srgb,var(--sf-tint)_55%,transparent),transparent_70%)_0_0/160%_160%,radial-gradient(50%_70%_at_75%_65%,rgb(240_169_59/0.45),transparent_70%)_0_0/160%_160%,#12131c]'
                  )}
                  aria-hidden
                />
                <span
                  className={cn(
                    POP,
                    'absolute top-[42%] left-1/2 grid size-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/92 text-[#0a0b0f]'
                  )}
                  aria-hidden
                >
                  <IconPlaceholder
                    lucide='PlayIcon'
                    tabler='IconPlayerPlay'
                    hugeicons='PlayIcon'
                    phosphor='PlayIcon'
                    remixicon='RiPlayLine'
                    className='size-3 translate-x-px fill-current'
                  />
                </span>
                <span
                  className={cn(
                    POP,
                    'absolute inset-x-[9px] bottom-[9px] flex justify-between text-[10.5px] font-semibold text-white'
                  )}
                  style={{ '--sf-n': 1 } as CSSProperties}
                >
                  {WORKFLOW.video.label}
                  <span className={cn('font-medium text-[rgb(243_244_247/0.7)]', MONO)}>{WORKFLOW.video.length}</span>
                </span>
                <span className={cn(POP, 'absolute inset-x-0 bottom-0 h-[3px] bg-white/15')} aria-hidden>
                  <span className='block h-full origin-left animate-[sf-sc-progress_9s_linear_infinite] bg-(color:--sf-tint)' />
                </span>
              </>,
              {
                wireClass: '[--wire-rest:#ffffff] shadow-[0_6px_18px_-8px_rgb(22_19_15/0.35)]'
              }
            )}
          </div>
        </div>

        {slot(
          3,
          'grid h-[62px] grid-cols-3 gap-2.5 max-[560px]:h-auto max-[560px]:grid-cols-1 max-[560px]:not-data-[filled]:min-h-[120px]',
          'Features with sources',
          <>
            {WORKFLOW.features.map((feature, n) => (
              <span
                key={feature.title}
                className={cn(
                  POP,
                  'grid grid-cols-[auto_minmax(0,1fr)_auto] content-center gap-x-2 gap-y-[3px] rounded-lg border border-(color:--sc-line) bg-[#fafafb] px-3 max-[560px]:h-[46px]'
                )}
                style={{ '--sf-n': n } as CSSProperties}
              >
                <span
                  className='size-2 rounded-[3px] bg-(color:--sc-accent) [transition:background-color_0.8s_ease]'
                  aria-hidden
                />
                <span className='text-[12.5px] font-semibold'>{feature.title}</span>
                <span className='col-[2/-1] overflow-hidden text-[11.5px] text-ellipsis whitespace-nowrap text-(color:--sc-body)'>
                  {feature.text}
                </span>
                <span
                  className={cn(
                    'col-start-3 row-start-1 text-[9px] tracking-[0.06em] text-(color:--sf-tint) uppercase',
                    MONO
                  )}
                >
                  source {n + 1}
                </span>
              </span>
            ))}
          </>
        )}
      </div>
    </div>
  )

  return (
    <div
      ref={rootRef}
      className='relative mx-auto flex w-full max-w-[640px] animate-[sf-flow-in_0.9s_var(--sf-ease)_var(--sf-flow-delay)_both] flex-col gap-[18px] lg:grid lg:h-[392px] lg:w-[1080px] lg:max-w-none lg:flex-none lg:grid-cols-[292px_minmax(128px,1fr)_660px] lg:items-center lg:gap-0'
      style={
        {
          '--sf-flow-delay': `${MOTION.flowDelay}s`,
          '--sf-to-hub': `${FLOW.toHub}s`,
          '--sf-to-ws': `${FLOW.toWorkspace}s`,
          '--sf-reveal': `${FLOW.reveal}s`,
          '--sf-clear': `${FLOW.clear}s`
        } as CSSProperties
      }
    >
      {paths && (
        <svg className='pointer-events-none absolute inset-0 size-full overflow-visible' aria-hidden>
          <path d={paths.trunk} className={cn(LINE, LINE_TRUNK)} />
          {paths.pins.map(([x, y], i) => (
            <circle
              key={`pin-${STEPS[i].agent}`}
              cx={x}
              cy={y}
              r={2.5}
              className={PIN}
              data-state={agentState(i)}
              style={{ '--sf-tint': agentOf(STEPS[i].agent).tint } as CSSProperties}
            />
          ))}
          {paths.toHub.map((d, i) => (
            <path
              key={STEPS[i].agent}
              d={d}
              className={cn(
                LINE,
                agentState(i) === 'active' && BEFORE_HUB.includes(shown.phase)
                  ? LINE_LIVE
                  : agentState(i) === 'done'
                    ? LINE_DONE
                    : LINE_REST
              )}
              style={{ '--sf-tint': agentOf(STEPS[i].agent).tint } as CSSProperties}
            />
          ))}
          {working && (
            <path
              d={paths.toWorkspace[shown.step]}
              className={cn(LINE, shown.phase === 'toWorkspace' ? LINE_LIVE : LINE_OUT)}
              style={{ '--sf-tint': working.tint } as CSSProperties}
            />
          )}

          {(shown.phase === 'toHub' || shown.phase === 'toWorkspace') && (
            <g
              key={`beam-${shown.seq}`}
              style={{ '--sf-tint': agentOf(STEPS[shown.step].agent).tint } as CSSProperties}
            >
              <path
                d={(shown.phase === 'toHub' ? paths.toHub : paths.toWorkspace)[shown.step]}
                pathLength={1}
                className={cn(TAIL, shown.phase === 'toHub' ? TAIL_IN : TAIL_OUT)}
              />
              <path
                d={(shown.phase === 'toHub' ? paths.toHub : paths.toWorkspace)[shown.step]}
                pathLength={1}
                className={cn(HEAD, shown.phase === 'toHub' ? HEAD_IN : HEAD_OUT)}
              />
            </g>
          )}
        </svg>
      )}

      <ul
        data-clear
        className='relative z-1 grid grid-cols-3 gap-2 max-[560px]:grid-cols-2 lg:grid-cols-2 lg:gap-2.5'
        aria-label='Your AI team'
      >
        {cells}
      </ul>

      {hubZone}

      {screen}
    </div>
  )
}

const ScreenArt = ({ generating }: { generating: boolean }) => (
  <svg
    viewBox='0 0 320 210'
    preserveAspectRatio='xMidYMid slice'
    className={cn('size-full', generating && 'animate-[sf-sc-generate_var(--sf-reveal)_ease-out_both]')}
    aria-hidden
  >
    <defs>
      <linearGradient id='sf-sc-sky' x1='0' y1='0' x2='0' y2='1'>
        <stop offset='0' stopColor='#1b1838' />
        <stop offset='0.55' stopColor='#7a3f6b' />
        <stop offset='1' stopColor='#f0a93b' />
      </linearGradient>
      <linearGradient id='sf-sc-hill' x1='0' y1='0' x2='0' y2='1'>
        <stop offset='0' stopColor='#2a1d3d' />
        <stop offset='1' stopColor='#120f1f' />
      </linearGradient>
    </defs>
    <rect width='320' height='210' fill='url(#sf-sc-sky)' />
    <circle cx='212' cy='132' r='34' fill='#ffd79a' opacity='0.9' />
    <circle cx='212' cy='132' r='60' fill='#ffd79a' opacity='0.12' />
    <path d='M0 150 C60 120 110 160 170 138 S270 112 320 140 V210 H0Z' fill='#4a2a52' opacity='0.85' />
    <path d='M0 172 C70 150 130 186 200 166 S290 150 320 168 V210 H0Z' fill='url(#sf-sc-hill)' />
    <g
      className='group-data-[animated]/sc:animate-[sf-sc-float_4.5s_ease-in-out_infinite]'
      transform='translate(54 44)'
    >
      <rect width='118' height='78' rx='10' fill='#0f1018' opacity='0.82' stroke='#ffffff' strokeOpacity='0.25' />
      <rect x='12' y='14' width='46' height='6' rx='3' fill='#ffffff' opacity='0.8' />
      <rect x='12' y='28' width='92' height='4' rx='2' fill='#ffffff' opacity='0.3' />
      <rect x='12' y='38' width='76' height='4' rx='2' fill='#ffffff' opacity='0.3' />
      <rect x='12' y='54' width='38' height='12' rx='6' fill='#f0a93b' />
    </g>
    <g fill='#ffffff'>
      <circle cx='36' cy='30' r='1.2' opacity='0.7' />
      <circle cx='270' cy='40' r='1.4' opacity='0.8' />
      <circle cx='190' cy='22' r='1' opacity='0.6' />
      <circle cx='300' cy='78' r='1' opacity='0.5' />
    </g>
  </svg>
)

export default WorkflowDemo
