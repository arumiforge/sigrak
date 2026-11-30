/**
 * The built-in sample of the demo on sigrak.com/demo (UX-12c, D-503):
 * keys only; every text is in resources/lang/id/marketing_tools.json
 * under `demo.*`. Nothing here comes from a server or an AI: the demo
 * walks a teacher's RPM flow (content-engine.md "RPM": Kapan, Apa,
 * Cara, then the result) on this fixed sample. The RPM sections follow
 * the four planning components of pembelajaran mendalam
 * (docs/data/regulations/deep-learning-slides.json `lesson_plan`).
 * Plain data without imports, so the unit tests load it in Node.
 */
export const DEMO_STEPS = ['template', 'answer', 'build', 'review'] as const
export type DemoStep = (typeof DEMO_STEPS)[number]

export const DEMO_TEMPLATES = ['rpm', 'question_bank', 'worksheet', 'quiz'] as const

export const DEMO_TOPICS = ['plants', 'matter', 'force'] as const
export type DemoTopic = (typeof DEMO_TOPICS)[number]

export const DEMO_GOALS = ['goal_one', 'goal_two'] as const
export type DemoGoal = (typeof DEMO_GOALS)[number]

/** The learning models of the RPM wizard's Cara step (content-engine.md). */
export const DEMO_MODELS = ['auto', 'pjbl', 'inquiry', 'problem', 'game', 'discussion'] as const
export type DemoModel = (typeof DEMO_MODELS)[number]

/** What "Biarkan otomatis" picks for each sample topic. */
export const AUTO_MODEL: Record<DemoTopic, Exclude<DemoModel, 'auto'>> = {
  plants: 'inquiry',
  matter: 'discussion',
  force: 'game',
}

/** Group counts (perlu bimbingan, cukup, siap pengayaan): counts only, never names (D-295). */
export const DEMO_GROUPS = ['support', 'ready', 'enrich'] as const
export type DemoGroup = (typeof DEMO_GROUPS)[number]
export const DEMO_GROUP_START: Record<DemoGroup, number> = { support: 6, ready: 16, enrich: 6 }
export const DEMO_GROUP_MAX = 40

/** The parts SIGRAK writes one after another (the RPM step plan: design → meetings → assessment). */
export const BUILD_PARTS = ['design', 'meetings', 'assessment'] as const
/** Milliseconds per part in the demo; the real app takes as long as Gemini needs. */
export const BUILD_PART_MS = 900
/** How long "Perbaiki bagian ini" pretends to work. */
export const FIX_MS = 1100

/** Rows of the result the teacher may change in place. */
export const EDITABLE_ROWS = [
  'understand',
  'apply',
  'reflect',
  'initial',
  'process',
  'final',
] as const
export type EditableRow = (typeof EDITABLE_ROWS)[number]

/** Which step comes after `step`, or null at the end. */
export function nextStep(step: DemoStep): DemoStep | null {
  const index = DEMO_STEPS.indexOf(step)
  return index < DEMO_STEPS.length - 1 ? DEMO_STEPS[index + 1] : null
}

/** The model a choice ends up with ("Biarkan otomatis" follows the topic). */
export function resolvedModel(model: DemoModel, topic: DemoTopic): Exclude<DemoModel, 'auto'> {
  return model === 'auto' ? AUTO_MODEL[topic] : model
}
