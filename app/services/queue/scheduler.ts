import { resolveSchedules, scheduledTasks, type ScheduledTask } from '#jobs/schedule'
import { queue } from '#services/queue/queues'
import { queueNames } from '#services/queue/wait_metrics'

export type ScheduleSync = { upserted: string[]; removed: string[] }

/**
 * Makes the BullMQ job schedulers match `tasks`, with the job times
 * read from the settings (`resolveSchedules`): adds or updates each
 * one (idempotent, so two scheduler processes never double a job) and
 * removes schedulers that are no longer listed. Only the `scheduler`
 * role calls this; every scheduler on SIGRAK's queues comes from here.
 */
export async function syncSchedules(
  tasks: ScheduledTask[] = scheduledTasks
): Promise<ScheduleSync> {
  const upserted: string[] = []
  const removed: string[] = []
  const resolved = await resolveSchedules(tasks)

  for (const task of resolved) {
    await queue(task.queue).upsertJobScheduler(
      task.id,
      { pattern: task.pattern, tz: task.tz },
      { name: task.jobName, data: {} }
    )
    upserted.push(task.id)
  }

  for (const name of queueNames) {
    const wanted = new Set(resolved.filter((task) => task.queue === name).map((task) => task.id))
    for (const existing of await queue(name).getJobSchedulers()) {
      if (!wanted.has(existing.key)) {
        await queue(name).removeJobScheduler(existing.key)
        removed.push(existing.key)
      }
    }
  }

  return { upserted, removed }
}
