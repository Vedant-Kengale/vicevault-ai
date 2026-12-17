import { useCallback, useEffect, useMemo, useState } from 'react'
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient'
import { AuthContext } from './authContext'

const EMPTY_USER = {
  id: null,
  name: '',
  handle: '',
  email: '',
  bio: '',
  primaryPlatform: 'kick',
  isAuthenticated: false,
}

function mapSupabaseUser(authUser, profileRow = null) {
  const meta = authUser?.user_metadata ?? {}
  const fallbackName =
    profileRow?.full_name ||
    meta.full_name ||
    (authUser?.email ? authUser.email.split('@')[0] : 'Creator')
  const rawHandle = profileRow?.handle || meta.handle || ''

  return {
    id: authUser.id,
    name: fallbackName,
    handle: rawHandle ? (rawHandle.startsWith('@') ? rawHandle : `@${rawHandle}`) : '@creator',
    email: authUser.email ?? '',
    bio: profileRow?.bio ?? '',
    primaryPlatform: profileRow?.primary_platform ?? 'kick',
    isAuthenticated: true,
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(EMPTY_USER)
  const [session, setSession] = useState(null)
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured)
  const [recoveryMode, setRecoveryMode] = useState(false)

  const fetchProfileRow = useCallback(async (userId) => {
    if (!supabase || !userId) return null
    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, handle, bio, primary_platform')
      .eq('id', userId)
      .maybeSingle()
    if (error) return null
    return data
  }, [])

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      return undefined
    }

    let active = true

    const hydrate = async () => {
      try {
        const {
          data: { session: currentSession },
        } = await supabase.auth.getSession()

        if (!active) return
        setSession(currentSession)

        if (currentSession?.user) {
          const profileRow = await fetchProfileRow(currentSession.user.id)
          if (active) {
            setUser(mapSupabaseUser(currentSession.user, profileRow))
          }
        } else {
          setUser(EMPTY_USER)
        }
      } finally {
        if (active) setAuthLoading(false)
      }
    }

    hydrate()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, nextSession) => {
      if (!active) return
      setSession(nextSession)

      if (event === 'PASSWORD_RECOVERY') {
        setRecoveryMode(true)
      }

      if (nextSession?.user) {
        const profileRow = await fetchProfileRow(nextSession.user.id)
        if (active) {
          setUser(mapSupabaseUser(nextSession.user, profileRow))
        }
      } else {
        setUser(EMPTY_USER)
        setRecoveryMode(false)
      }
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [fetchProfileRow])

  const signUp = useCallback(async ({ name, handle, email, password }) => {
    const cleanHandle = handle.trim().startsWith('@') ? handle.trim() : `@${handle.trim()}`

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/login`,
          data: {
            full_name: name.trim(),
            handle: cleanHandle,
          },
        },
      })
      if (error) return { data: null, error: error.message, needsEmailConfirmation: false }
      const needsEmailConfirmation = Boolean(data.user && !data.session)
      return { data, error: null, needsEmailConfirmation }
    }

    setUser({
      id: 'demo-user-1',
      name: name.trim(),
      handle: cleanHandle,
      email: email.trim(),
      bio: 'GTA VI content creator & Kick stream clipper crafting 9:16 viral shorts.',
      primaryPlatform: 'kick',
      isAuthenticated: true,
    })
    return { data: { demo: true }, error: null, needsEmailConfirmation: false }
  }, [])

  const signIn = useCallback(
    async ({ email, password }) => {
      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        })
        if (error) return { data: null, error: error.message }
        if (data.user) {
          const profileRow = await fetchProfileRow(data.user.id)
          setUser(mapSupabaseUser(data.user, profileRow))
        }
        return { data, error: null }
      }

      if (password === 'wrongpass') {
        return {
          data: null,
          error: 'Simulated auth error: Invalid credentials (try any other 6+ char password).',
        }
      }

      setUser((prev) => ({
        id: 'demo-user-1',
        name: prev.name || email.trim().split('@')[0] || 'Vedant Kengale',
        handle: prev.handle || '@vicecity_vedant',
        email: email.trim(),
        bio: prev.bio || 'GTA VI content creator & Kick stream clipper crafting 9:16 viral shorts.',
        primaryPlatform: prev.primaryPlatform || 'kick',
        isAuthenticated: true,
      }))
      return { data: { demo: true }, error: null }
    },
    [fetchProfileRow],
  )

  const signOut = useCallback(async () => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.signOut()
      if (error) return { error: error.message }
    }
    setSession(null)
    setUser(EMPTY_USER)
    setRecoveryMode(false)
    return { error: null }
  }, [])

  const requestPasswordReset = useCallback(async (email) => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/reset-password`,
      })
      if (error) return { error: error.message }
      return { error: null }
    }
    return { error: null, demo: true }
  }, [])

  const updatePassword = useCallback(async (newPassword) => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.updateUser({ password: newPassword })
      if (error) return { error: error.message }
      setRecoveryMode(false)
      return { error: null }
    }
    setRecoveryMode(false)
    return { error: null, demo: true }
  }, [])

  const updateProfile = useCallback(
    async ({ name, handle, bio, primaryPlatform }) => {
      const cleanHandle = handle.trim().startsWith('@') ? handle.trim() : `@${handle.trim()}`

      if (isSupabaseConfigured && supabase && user.id) {
        const { error } = await supabase.from('profiles').upsert(
          {
            id: user.id,
            full_name: name.trim(),
            handle: cleanHandle,
            bio: bio.trim(),
            primary_platform: primaryPlatform,
          },
          { onConflict: 'id' },
        )
        if (error) return { error: error.message }
      }

      setUser((prev) => ({
        ...prev,
        name: name.trim(),
        handle: cleanHandle,
        bio: bio.trim(),
        primaryPlatform,
      }))
      return { error: null }
    },
    [user.id],
  )

  const value = useMemo(
    () => ({
      user,
      session,
      authLoading,
      recoveryMode,
      isSupabaseConfigured,
      signUp,
      signIn,
      signOut,
      requestPasswordReset,
      updatePassword,
      updateProfile,
    }),
    [
      user,
      session,
      authLoading,
      recoveryMode,
      signUp,
      signIn,
      signOut,
      requestPasswordReset,
      updatePassword,
      updateProfile,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
