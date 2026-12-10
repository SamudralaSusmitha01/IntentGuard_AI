import { apiRequest } from './client'

export type Priority = 'High' | 'Medium' | 'Low'

export interface Intention {
  intention_id: number
  user_id: number
  title: string
  description: string | null
  category: string | null
  expected_duration: number | null
  priority: string
  created_at: string
}

export interface CreateIntentionRequest {
  title: string
  description?: string | null
  category?: string | null
  expected_duration?: number | null
  priority: Priority
}

export async function getIntentions(): Promise<Intention[]> {
  return apiRequest<Intention[]>('/intentions')
}

export async function getIntention(
  intentionId: number,
): Promise<Intention> {
  return apiRequest<Intention>(`/intentions/${intentionId}`)
}

export async function createIntention(
  data: CreateIntentionRequest,
): Promise<Intention> {
  return apiRequest<Intention>('/intentions', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export async function deleteIntention(
  intentionId: number,
): Promise<void> {
  await apiRequest<void>(`/intentions/${intentionId}`, {
    method: 'DELETE',
  })
}