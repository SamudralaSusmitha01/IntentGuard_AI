import { apiRequest } from './client'

export interface FocusSession {
  session_id: number
  user_id: number
  intention_id: number
  start_time: string
  end_time: string | null
  status: 'active' | 'completed'
  total_focus_duration: number
}

export interface StartSessionRequest {
  intention_id: number
}

export interface FocusSessionStatistics {
  session_id: number
  total_focus_duration: number
}

export async function getSessions(): Promise<FocusSession[]> {
  return apiRequest<FocusSession[]>('/sessions')
}

export async function getSession(
  sessionId: number,
): Promise<FocusSession> {
  return apiRequest<FocusSession>(`/sessions/${sessionId}`)
}

export async function startSession(
  data: StartSessionRequest,
): Promise<FocusSession> {
  return apiRequest<FocusSession>('/sessions', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export async function endSession(
  sessionId: number,
): Promise<FocusSession> {
  return apiRequest<FocusSession>(`/sessions/${sessionId}/end`, {
    method: 'PUT',
  })
}

export async function getSessionStatistics(
  sessionId: number,
): Promise<FocusSessionStatistics> {
  return apiRequest<FocusSessionStatistics>(
    `/sessions/${sessionId}/statistics`,
  )
}