import { createContext, useContext } from 'react'

export const AuthContext = createContext(null)

export function useMockAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useMockAuth must be used within AuthProvider')
  }
  return ctx
}
