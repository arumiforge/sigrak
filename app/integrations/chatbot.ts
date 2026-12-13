import { randomUUID } from 'node:crypto'
import { DateTime } from 'luxon'
import type { ChangeInput } from '#configuration/changes'
import {
  hintOf,
  integrationChanges,
  currentIntegration,
  integrationValues,
  readIntegration,
} from './store.js'

/**
 * The chatbot's provider: the owner's OpenAI-compatible base URL, model
 * and keys, tried in order with failover (D-393, Fondasi F-019). Only
 * saved here; the chatbot itself comes with its own slice. A change is
 * a set of change items (Ringkasan perubahan); adding or removing a key
 * proposes the whole new list, computed from the decrypted current one.
 */

/** Keys the owner may keep for rotation. */
export const CHATBOT_MAX_KEYS = 10

export async function presentChatbot() {
  const saved = await readIntegration('chatbot')
  const value = saved?.value ?? (await integrationValues('chatbot'))
  return {
    saved: saved !== null,
    baseUrl: value.baseUrl,
    model: value.model,
    keys: value.keys.map((key) => ({
      id: key.id,
      label: key.label,
      addedAt: key.addedAt,
      ...hintOf(key.secret),
    })),
  }
}

export async function chatbotProviderChanges(input: { baseUrl: string; model: string }) {
  const current = await currentIntegration('chatbot')
  return integrationChanges('chatbot', current, { baseUrl: input.baseUrl, model: input.model })
}

export type AddKeyOutcome =
  { outcome: 'added'; inputs: ChangeInput[] } | { outcome: 'duplicate' | 'full' }

/** Adds a key at the end of the rotation; the same key twice is refused. */
export async function chatbotKeyAdded(input: {
  label: string
  secret: string
}): Promise<AddKeyOutcome> {
  const current = await currentIntegration('chatbot')
  if (current.keys.some((key) => key.secret === input.secret)) return { outcome: 'duplicate' }
  if (current.keys.length >= CHATBOT_MAX_KEYS) return { outcome: 'full' }
  const key = {
    id: randomUUID(),
    label: input.label,
    secret: input.secret,
    addedAt: DateTime.now().toISO()!,
  }
  return {
    outcome: 'added',
    inputs: integrationChanges('chatbot', current, { keys: [...current.keys, key] }),
  }
}

/** The change items that take a key out of the rotation (none for an unknown key). */
export async function chatbotKeyRemoved(id: string) {
  const current = await currentIntegration('chatbot')
  if (!current.keys.some((key) => key.id === id)) return []
  return integrationChanges('chatbot', current, {
    keys: current.keys.filter((key) => key.id !== id),
  })
}
