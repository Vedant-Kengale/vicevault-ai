import axios from 'axios'
import { isSupabaseConfigured, supabase } from './supabaseClient'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1'

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
})

apiClient.interceptors.request.use(async (config) => {
  if (isSupabaseConfigured && supabase) {
    const {
      data: { session },
    } = await supabase.auth.getSession()
    if (session?.access_token) {
      config.headers.Authorization = `Bearer ${session.access_token}`
    }
  }
  return config
})

export async function fetchDashboardSummary() {
  const { data } = await apiClient.get('/dashboard/summary')
  return data
}

export async function importPlatformLinkApi(payload) {
  const { data } = await apiClient.post('/projects/import-link', payload)
  return data
}

export async function uploadVideoProjectApi(formData) {
  const { data } = await apiClient.post('/projects/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 120000,
  })
  return data
}

export async function fetchProjectStatusApi(projectId) {
  const { data } = await apiClient.get(`/projects/${projectId}`)
  return data
}

export async function fetchClipsApi() {
  const { data } = await apiClient.get('/clips')
  return data
}

export async function deleteClipApi(clipId) {
  const { data } = await apiClient.delete(`/clips/${clipId}`)
  return data
}

export async function generateAssCaptionsApi(payload) {
  const { data } = await apiClient.post('/captions/ass', payload)
  return data
}
