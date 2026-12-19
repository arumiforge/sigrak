import { randomUUID } from 'node:crypto'
import encryption from '@adonisjs/core/services/encryption'
import AiCredential from '#models/ai_credential'
import { addCount, dice, insertCount, insertRows, type SeedContext } from './context.js'
import type { Dice } from './random.js'

/**
 * Exam sessions for the exam site (TKA practice, D-392) and the AI
 * layer's records (RS-31): teachers' Gemini keys in every state,
 * generations over the last 60 days with their steps, and the usage
 * log the console's Kesehatan sistem reads. Keys are invented values
 * that can never call a provider; the documented demo accounts get no
 * working key (a staging tester adds their own).
 */

const SUBJECTS = ['Matematika', 'Bahasa Indonesia'] as const

/** The demo exam card on ujian.; its password is the shared demo password. */
export const DEMO_CARD = 'demo-peserta'

export async function seedExams(ctx: SeedContext) {
  const d = dice(ctx, 'exams')
  const now = ctx.now
  let sessions = 0
  let participants = 0
  const byStatus = new Map<string, number>()
  for (const school of ctx.schools) {
    const sixth = school.currentClasses.filter((c) => c.grade === 6)
    if (school.state === 'empty' || sixth.length === 0) continue
    const plans: { title: string; opensAt: typeof now; closesAt: typeof now; status: string }[] = []
    if (school.state === 'full') {
      const subject = d.pick(SUBJECTS)
      plans.push({
        title: `Latihan TKA ${subject} Kelas 6 (putaran 1)`,
        opensAt: now.minus({ days: d.int(30, 60) }),
        closesAt: now.minus({ days: d.int(20, 29) }),
        status: 'closed',
      })
      // The demo SD always has an open session (its demo exam card signs in on ujian.).
      const open = d.chance(0.6) || school === ctx.schools[0]
      plans.push({
        title: `Latihan TKA ${subject === 'Matematika' ? 'Bahasa Indonesia' : 'Matematika'} Kelas 6`,
        opensAt: open ? now.minus({ hours: d.int(1, 48) }) : now.plus({ days: d.int(3, 20) }),
        closesAt: open ? now.plus({ days: d.int(2, 14) }) : now.plus({ days: d.int(21, 30) }),
        status: open ? 'open' : 'scheduled',
      })
    } else if (d.chance(0.4)) {
      plans.push({
        title: 'Latihan TKA Matematika Kelas 6 (draf)',
        opensAt: now.plus({ days: d.int(10, 30) }),
        closesAt: now.plus({ days: d.int(31, 45) }),
        status: 'draft',
      })
    }
    for (const plan of plans) {
      const created = plan.opensAt.minus({ days: 7 }).toJSDate()
      const [sessionId] = await insertRows(ctx.owner, 'exam_sessions', [
        {
          public_id: randomUUID(),
          school_id: school.id,
          title: plan.title,
          opens_at: plan.opensAt.toJSDate(),
          closes_at: plan.closesAt.toJSDate(),
          status: plan.status,
          created_at: created,
          updated_at: created,
        },
      ])
      sessions++
      byStatus.set(plan.status, (byStatus.get(plan.status) ?? 0) + 1)
      const rows: Record<string, unknown>[] = []
      let serial = 1
      for (let classIndex = 0; classIndex < sixth.length; classIndex++) {
        const size = d.int(20, 32)
        for (let n = 0; n < size; n++) {
          rows.push({
            public_id: randomUUID(),
            exam_session_id: sessionId,
            username: `peserta${String(serial++).padStart(3, '0')}`,
            // Exam cards are printed for pupils; the password is stored encrypted (D-392).
            password: encryption.encrypt(`kartu-${d.digits(4)}`),
            status: participantStatus(d, plan.status),
            created_at: created,
            updated_at: created,
          })
        }
      }
      if (school === ctx.schools[0] && plan.status === 'open' && rows.length > 0) {
        rows[0].username = DEMO_CARD
        rows[0].password = encryption.encrypt(ctx.password)
        rows[0].status = 'not_started'
        ctx.demo.push({
          area: 'ujian',
          role: 'Kartu ujian murid (nama pengguna, bukan email)',
          scope: `${plan.title}, ${school.name}`,
          login: DEMO_CARD,
        })
      }
      participants += await insertCount(ctx.owner, 'exam_participants', rows)
    }
  }
  addCount(ctx, 'exam sessions', sessions)
  for (const [status, count] of byStatus) addCount(ctx, `exam sessions (${status})`, count)
  addCount(ctx, 'exam participants (exam cards)', participants)
}

function participantStatus(d: Dice, sessionStatus: string) {
  if (sessionStatus === 'closed') return d.chance(0.9) ? 'submitted' : 'expired'
  if (sessionStatus === 'open') {
    return d.weighted([
      ['not_started', 4],
      ['in_progress', 2],
      ['submitted', 4],
    ] as const)
  }
  return 'not_started'
}

const TOPICS = [
  'Pecahan senilai kelas 4',
  'Siklus air kelas 5',
  'Teks narasi kelas 3',
  'Bangun datar kelas 2',
  'Keragaman budaya kelas 4',
  'Gaya dan gerak kelas 4',
  'Membaca puisi kelas 5',
  'Kelipatan dan faktor kelas 4',
  'Sumber energi kelas 6',
  'Pengukuran panjang kelas 2',
]

const ERROR_CLASSES = [
  ['rate_limited_daily', 5],
  ['rate_limited', 3],
  ['key_invalid', 2],
  ['transient', 2],
  ['timeout', 1],
  ['malformed_output', 1],
  ['empty_reply', 1],
] as const

const MODELS = ['gemini-helium', 'gemini-3.8-flash', 'gemini-3.5-flash-lite'] as const

export async function seedAi(ctx: SeedContext) {
  const d = dice(ctx, 'ai')
  const demoLogins = new Set(ctx.demo.map((account) => account.login))
  let credentials = 0
  let generations = 0
  let steps = 0
  let logs = 0
  const genStatus = new Map<string, number>()

  for (const school of ctx.schools) {
    if (school.state === 'empty') continue
    const teachers = school.members.filter((m) => m.role === 'teacher')
    const credentialRows: Record<string, unknown>[] = []
    const owners: number[] = []
    for (const teacher of teachers) {
      const isDemo = demoLogins.has(teacher.email)
      if (!isDemo && !d.chance(school.state === 'full' ? 0.45 : 0.2)) continue
      if (isDemo && !teacher.email.startsWith('demo.guru-mapel')) continue
      const count = isDemo ? 1 : d.int(1, 3)
      for (let n = 0; n < count; n++) {
        const plain = `contoh-kunci-staging-${teacher.userId}-${n + 1}-${d.digits(6)}`
        const status = isDemo
          ? 'invalid'
          : d.weighted([
              ['active', 85],
              ['invalid', 10],
              ['disabled', 5],
            ] as const)
        const created = ctx.now.minus({ days: d.int(10, 120) }).toJSDate()
        credentialRows.push({
          public_id: randomUUID(),
          user_id: teacher.userId,
          label: `Kunci ${n + 1}`,
          project_label: `Proyek Gemini ${n + 1}`,
          account_label: null,
          secret: encryption.encrypt(plain),
          secret_last4: plain.slice(-4),
          secret_fingerprint: AiCredential.fingerprint(plain),
          status,
          is_backup: n > 0,
          invalid_reason: status === 'invalid' ? 'key_invalid' : null,
          consecutive_failures: status === 'invalid' ? 3 : 0,
          last_success_at:
            status === 'active' ? ctx.now.minus({ days: d.int(0, 5) }).toJSDate() : null,
          last_tested_at: created,
          multi_key_consent_at: count > 1 ? created : null,
          created_at: created,
          updated_at: created,
        })
        owners.push(teacher.userId)
      }
    }
    const credentialIds = await insertRows(ctx.owner, 'ai_credentials', credentialRows)
    credentials += credentialIds.length

    // Generations of teachers with an active key.
    const activeKey = new Map<number, number>()
    credentialRows.forEach((row, index) => {
      if (row.status === 'active' && !activeKey.has(owners[index])) {
        activeKey.set(owners[index], credentialIds[index])
      }
    })
    const genRows: Record<string, unknown>[] = []
    const genMeta: {
      userId: number
      credentialId: number
      status: string
      error: string | null
      at: Date
    }[] = []
    for (const [userId, credentialId] of activeKey) {
      const count = d.int(ctx.scale.generationsPerTeacher[0], ctx.scale.generationsPerTeacher[1])
      for (let n = 0; n < count; n++) {
        const at = ctx.now.minus({ days: d.int(0, 59), minutes: d.int(0, 600) })
        const status = d.weighted([
          ['succeeded', 82],
          ['failed', 13],
          ['cancelled', 5],
        ] as const)
        const error = status === 'failed' ? d.weighted(ERROR_CLASSES) : null
        genRows.push({
          public_id: randomUUID(),
          school_id: school.id,
          user_id: userId,
          template_key: 'demo',
          template_version: 1,
          kind: 'create',
          client_token: randomUUID(),
          specification: JSON.stringify({ topic: d.pick(TOPICS) }),
          status,
          runs: status === 'failed' && d.chance(0.3) ? 2 : 1,
          pinned_credential_id: credentialId,
          error_class: error,
          error_meta: error ? JSON.stringify({ step: 'content' }) : null,
          started_at: at.toJSDate(),
          finished_at: at.plus({ seconds: d.int(20, 140) }).toJSDate(),
          created_at: at.toJSDate(),
          updated_at: at.toJSDate(),
        })
        genMeta.push({ userId, credentialId, status, error, at: at.toJSDate() })
      }
    }
    const genIds = await insertRows(ctx.owner, 'generations', genRows)
    generations += genIds.length
    for (const meta of genMeta) genStatus.set(meta.status, (genStatus.get(meta.status) ?? 0) + 1)

    const stepRows: Record<string, unknown>[] = []
    const logRows: Record<string, unknown>[] = []
    genIds.forEach((generationId, index) => {
      const meta = genMeta[index]
      const keys = ['outline', 'content', 'review']
      keys.forEach((stepKey, position) => {
        const reached = meta.status === 'succeeded' || position <= 1
        const failedHere = meta.status === 'failed' && position === 1
        const cancelledHere = meta.status === 'cancelled' && position === 1
        const stepStatus = !reached
          ? 'pending'
          : failedHere
            ? 'failed'
            : cancelledHere
              ? 'pending'
              : 'succeeded'
        stepRows.push({
          generation_id: generationId,
          step_key: stepKey,
          position,
          status: stepStatus,
          attempts: stepStatus === 'pending' ? 0 : failedHere ? d.int(2, 4) : 1,
          output:
            stepStatus === 'succeeded'
              ? JSON.stringify({ text: `Contoh hasil langkah ${stepKey}.` })
              : null,
          started_at: stepStatus === 'pending' ? null : meta.at,
          finished_at: stepStatus === 'pending' ? null : meta.at,
          created_at: meta.at,
          updated_at: meta.at,
        })
        if (stepStatus === 'pending') return
        const attempts = failedHere ? d.int(2, 4) : 1
        for (let attempt = 1; attempt <= attempts; attempt++) {
          const failed = failedHere
          logRows.push({
            user_id: meta.userId,
            school_id: school.id,
            ai_credential_id: meta.credentialId,
            generation_id: generationId,
            step_key: stepKey,
            attempt,
            purpose: 'demo',
            model: d.pick(MODELS),
            outcome: failed ? meta.error! : 'success',
            http_status: failed ? (meta.error!.startsWith('rate') ? 429 : 400) : 200,
            input_tokens: d.int(300, 1800),
            output_tokens: failed ? 0 : d.int(200, 1000),
            latency_ms: d.int(800, 9000),
            created_at: meta.at,
          })
        }
      })
    })
    steps += await insertCount(ctx.owner, 'generation_steps', stepRows)
    logs += await insertCount(ctx.owner, 'ai_usage_logs', logRows)
  }
  addCount(ctx, 'teacher AI keys', credentials)
  addCount(ctx, 'generations', generations)
  for (const [status, count] of genStatus) addCount(ctx, `generations (${status})`, count)
  addCount(ctx, 'generation steps', steps)
  addCount(ctx, 'AI usage log rows', logs)
}
