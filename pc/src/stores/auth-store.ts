import { create } from 'zustand'
import { getCookie, setCookie, removeCookie } from '@/lib/cookies'

const ACCESS_TOKEN = 'thisisjustarandomstring'
const USER_INFO_KEY = 'japan_charter_auth_user'

export interface AuthUser {
  id?: string
  accountNo?: string
  email: string
  role: string | string[]
  roleName?: string
  department?: string
  exp?: number
  name?: string
  username?: string
  permissions?: string[]
}

interface AuthState {
  auth: {
    user: AuthUser | null
    setUser: (user: AuthUser | null) => void
    accessToken: string
    setAccessToken: (accessToken: string) => void
    resetAccessToken: () => void
    reset: () => void
  }
}

export const useAuthStore = create<AuthState>()((set) => {
  const cookieState = getCookie(ACCESS_TOKEN)
  const initToken = cookieState ? JSON.parse(cookieState) : ''

  let initUser: AuthUser | null = null
  try {
    const raw = typeof window !== 'undefined' ? localStorage.getItem(USER_INFO_KEY) : null
    if (raw) initUser = JSON.parse(raw)
  } catch (e) {
    console.error('Failed to parse cached user:', e)
  }

  return {
    auth: {
      user: initUser,
      setUser: (user) =>
        set((state) => {
          try {
            if (user) {
              localStorage.setItem(USER_INFO_KEY, JSON.stringify(user))
            } else {
              localStorage.removeItem(USER_INFO_KEY)
            }
          } catch {}
          return { ...state, auth: { ...state.auth, user } }
        }),
      accessToken: initToken,
      setAccessToken: (accessToken) =>
        set((state) => {
          setCookie(ACCESS_TOKEN, JSON.stringify(accessToken))
          return { ...state, auth: { ...state.auth, accessToken } }
        }),
      resetAccessToken: () =>
        set((state) => {
          removeCookie(ACCESS_TOKEN)
          return { ...state, auth: { ...state.auth, accessToken: '' } }
        }),
      reset: () =>
        set((state) => {
          removeCookie(ACCESS_TOKEN)
          try {
            localStorage.removeItem(USER_INFO_KEY)
          } catch {}
          return {
            ...state,
            auth: { ...state.auth, user: null, accessToken: '' },
          }
        }),
    },
  }
})
