import type { AuthSession, SortState } from '../types'

const AUTH_STORAGE_KEY = 'itguru.auth'
const SORT_STORAGE_KEY = 'itguru.products.sort'

function parseJson<T>(value: string | null): T | null {
  if (!value) {
    return null
  }

  try {
    return JSON.parse(value) as T
  } catch {
    return null
  }
}

export function readAuthSession(): AuthSession | null {
  const local = parseJson<AuthSession>(localStorage.getItem(AUTH_STORAGE_KEY))
  if (local) {
    return local
  }

  return parseJson<AuthSession>(sessionStorage.getItem(AUTH_STORAGE_KEY))
}

export function saveAuthSession(
  session: AuthSession,
  rememberUser: boolean,
): void {
  const serialized = JSON.stringify(session)

  if (rememberUser) {
    localStorage.setItem(AUTH_STORAGE_KEY, serialized)
    sessionStorage.removeItem(AUTH_STORAGE_KEY)
    return
  }

  sessionStorage.setItem(AUTH_STORAGE_KEY, serialized)
  localStorage.removeItem(AUTH_STORAGE_KEY)
}

export function clearAuthSession(): void {
  localStorage.removeItem(AUTH_STORAGE_KEY)
  sessionStorage.removeItem(AUTH_STORAGE_KEY)
}

export function readSortState(): SortState | null {
  const state = parseJson<SortState>(localStorage.getItem(SORT_STORAGE_KEY))

  if (!state) {
    return null
  }

  if (state.order !== 'asc' && state.order !== 'desc') {
    return null
  }

  const validFields = new Set(['title', 'brand', 'sku', 'rating', 'price'])
  if (state.field !== null && !validFields.has(state.field)) {
    return null
  }

  return state
}

export function saveSortState(state: SortState): void {
  localStorage.setItem(SORT_STORAGE_KEY, JSON.stringify(state))
}
