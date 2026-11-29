export const DISPLAY = 'font-[family-name:"Unbounded",ui-sans-serif,system-ui,sans-serif]'

export const MONO = 'font-[family-name:"Geist_Mono",ui-monospace,SFMono-Regular,Menlo,monospace]'

// Diagonal cut corners (top left, bottom right). Set --sf-cut on the element, 12px when unset
export const CUT =
  '[clip-path:polygon(var(--sf-cut,12px)_0,100%_0,100%_calc(100%_-_var(--sf-cut,12px)),calc(100%_-_var(--sf-cut,12px))_100%,0_100%,0_var(--sf-cut,12px))]'

// A border can't follow a clip-path, so the element paints the edge and ::before paints the face over it
export const CUT_EDGE = `${CUT} relative isolate bg-[var(--sf-edge,rgb(22_19_15/0.16))] before:absolute before:inset-px before:-z-10 before:[clip-path:inherit] before:[transition:background-color_0.25s_ease] focus-visible:[--sf-edge:var(--primary)] focus-visible:outline-none`

// As classes rather than a transition shorthand, so a Button's own transition-all is merged away instead of competing
export const EDGE_FADE = 'transition-[background-color] duration-250 ease-[ease]'

export const CUT_OUTLINE = `${CUT_EDGE} before:bg-[var(--sf-face,var(--card))]`

export const PRIMARY =
  'relative overflow-hidden bg-primary text-white [box-shadow:inset_0_1px_0_rgb(255_255_255/0.2)] transition-[background-color] duration-250 ease-[ease] after:absolute after:inset-0 after:-translate-x-[120%] after:bg-[linear-gradient(100deg,transparent_30%,rgb(255_255_255/0.28)_50%,transparent_70%)] after:[transition:translate_0.8s_var(--sf-ease)] hover:bg-(color:--sf-accent-lo) hover:text-white hover:after:translate-x-[120%]'

export type AgentId = 'chatgpt' | 'claude' | 'gemini' | 'copilot' | 'perplexity' | 'mistral'

export type AgentType = {
  id: AgentId
  name: string
  role: string
  tint: string
}

export const AGENTS: AgentType[] = [
  { id: 'chatgpt', name: 'ChatGPT', role: 'Content & images', tint: '#19C37D' },
  { id: 'claude', name: 'Claude', role: 'Copy & animation', tint: '#D97757' },
  { id: 'gemini', name: 'Gemini', role: 'Video & multimodal', tint: '#7A9CF5' },
  { id: 'copilot', name: 'Copilot', role: 'Code & components', tint: '#B38CFA' },
  { id: 'perplexity', name: 'Perplexity', role: 'Research & sources', tint: '#20B8CD' },
  { id: 'mistral', name: 'Mistral', role: 'Translation', tint: '#FFB020' }
]

export type ContributionType = {
  agent: AgentId
  makes: string
}

export const WORKFLOW = {
  url: 'flowpilot.app',
  brand: 'FlowPilot',
  steps: [
    { agent: 'chatgpt', makes: 'headline and hero image' },
    { agent: 'claude', makes: 'copy and animation' },
    { agent: 'gemini', makes: 'product video' },
    { agent: 'perplexity', makes: 'researched features' },
    { agent: 'copilot', makes: 'sign-up form' },
    { agent: 'mistral', makes: 'nine languages' }
  ] satisfies ContributionType[],
  headline: ['Plan less.', 'Do more.'],
  copy: 'FlowPilot organizes your tasks, plans your day and automates the busywork, for freelancers and small teams.',
  features: [
    { title: 'Smart tasks', text: 'Priorities set for you' },
    { title: 'AI planner', text: 'Your day, planned at 9am' },
    { title: 'Automations', text: 'Busywork runs itself' }
  ],
  video: { label: 'Product demo', length: '0:42' },
  email: 'you@studio.com',
  button: 'Start free',
  languages: ['EN', 'ES', 'DE', 'FR', 'JA'],
  published: 'Published in 9 languages'
}

// Seconds each phase of one model's turn lasts; the finished page rests, then clears as the first model lights up again
export const FLOW = {
  activate: 0.25,
  toHub: 1.2,
  hub: 0.2,
  toWorkspace: 1,
  reveal: 1.2,
  settle: 0.3,
  rest: 1.4,
  clear: 0.6
}

// Seconds: when the iris starts to open and the hero's entrance begins under it, and when the splash is gone
export const SPLASH = {
  reveal: 1.1,
  duration: 1.6
}

// Seconds into the hero's entrance before the demo rises in
export const MOTION = {
  flowDelay: 0.9
}

// The crosshair marks: a + every gap px, arms size px long, at strength (0-1) ink; within reach px of the cursor they warm
export const BACKDROP = {
  marks: { gap: 64, size: 3, reach: 170, strength: 0.24 }
}
