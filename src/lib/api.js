// Shared API helper — JWT stored in localStorage, auto-attached to requests.
const TOKEN_KEY = 'adse_token'
const USER_KEY = 'adse_user'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || 'null')
  } catch {
    return null
  }
}

export function saveSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}

const VITE_API_URL = import.meta.env.VITE_API_URL
let rawBase = (VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:3000' : '')).trim().replace(/\/+$/, '')
if (rawBase && !/^https?:\/\//i.test(rawBase)) {
  rawBase = `https://${rawBase}`
}
const BASE_URL = rawBase

export function getApiUrl(path) {
  if (!path) return ''
  if (/^https?:\/\//i.test(path)) return path
  const cleanPath = path.startsWith('/') ? path : `/${path}`
  return BASE_URL ? `${BASE_URL}${cleanPath}` : cleanPath
}

export function logout() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

export async function apiRequest(path, { method = 'GET', body, formData } = {}) {
  const headers = {}
  const token = getToken()
  if (token) headers['Authorization'] = `Bearer ${token}`
  let payload
  if (formData) {
    payload = formData // browser sets multipart boundary
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    payload = JSON.stringify(body)
  }

  const url = getApiUrl(path)
  const res = await fetch(url, { method, headers, body: payload })

  let data = null
  const text = await res.text()
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = { raw: text }
    }
  }

  if (!res.ok) {
    if (res.status === 401 && getToken()) logout() // stale token
    const message = (data && (data.error || data.message)) || `Request failed (${res.status})`
    const err = new Error(message)
    err.status = res.status
    throw err
  }
  return data
}

export function isLoggedIn() {
  return !!getToken() && !!getStoredUser()
}

export const ROLE_LABELS = {
  SUPER_ADMIN: 'Super Admin',
  ADMIN: 'Admin · HOD',
  FACULTY: 'Faculty',
  STUDENT: 'Student',
}

export function fmtBytes(n) {
  if (!Number.isFinite(n)) return ''
  const units = ['B', 'KB', 'MB', 'GB']
  let i = 0
  while (n >= 1024 && i < units.length - 1) {
    n /= 1024
    i++
  }
  return `${n.toFixed(i === 0 ? 0 : 1)} ${units[i]}`
}

export function fmtDate(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
}

export async function fetchWithTimeout(
  url,
  options = {},
  { timeoutMs = 25000, retries = 1 } = {},
) {
  let lastError
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)
    try {
      const res = await fetch(url, {
        ...options,
        signal: controller.signal,
      })
      clearTimeout(timer)
      return res
    } catch (err) {
      clearTimeout(timer)
      lastError =
        err.name === 'AbortError'
          ? new Error('Server is waking up (timeout). Please retry.')
          : err
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 1500))
      }
    }
  }
  throw lastError
}

export function toCloudinaryOptimized(url, { width = 900, format = 'auto' } = {}) {
  if (!url || !url.includes('res.cloudinary.com') || !url.includes('/upload/')) {
    return url
  }
  return url.replace('/upload/', `/upload/f_${format},q_auto,w_${width},c_limit/`)
}