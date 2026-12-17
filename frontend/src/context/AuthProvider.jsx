import { useCallback, useMemo, useState } from 'react'
import { AuthContext } from './authContext'

const DEFAULT_USER = {
  name: 'Vedant Kengale',
  handle: '@vicecity_vedant',
  email: 'vedantkengale96@gmail.com',
  bio: 'GTA VI content creator & Kick stream clipper crafting 9:16 viral shorts.',
  primaryPlatform: 'kick',
  isAuthenticated: true,
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(DEFAULT_USER)

  const loginMock = useCallback(({ email }) => {
    setUser((prev) => ({
      ...prev,
      email,
      name: email.split('@')[0] || prev.name,
      isAuthenticated: true,
    }))
  }, [])

  const registerMock = useCallback(({ name, handle, email }) => {
    setUser({
      name,
      handle: handle.startsWith('@') ? handle : `@${handle}`,
      email,
      bio: 'New VICEVAULT AI creator ready for Vice City clip automation.',
      primaryPlatform: 'kick',
      isAuthenticated: true,
    })
  }, [])

  const updateProfileMock = useCallback((updates) => {
    setUser((prev) => ({ ...prev, ...updates }))
  }, [])

  const logoutMock = useCallback(() => {
    setUser((prev) => ({ ...prev, isAuthenticated: false }))
  }, [])

  const value = useMemo(
    () => ({ user, loginMock, registerMock, updateProfileMock, logoutMock }),
    [user, loginMock, registerMock, updateProfileMock, logoutMock],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
