interface Profile {
  id: number
  username: string
  name: string
  language: string
  contact: string | null
  role: string
}

/** Токен в useState — синхронный источник правды; cookie — только для переживания перезагрузки. */
export function useAuthToken() {
  return useState<string | null>('auth.token', () => useCookie('retail_jwt').value ?? null)
}

export function useAuth() {
  const token = useAuthToken()
  const profile = useState<Profile | null>('auth.profile', () => null)

  const baseHeaders = {
    Accept: 'application/json',
    'Accept-Language': 'ru',
    Timezone: 'Asia/Tashkent'
  }

  async function signIn(username: string, password: string, rememberMe = true) {
    const res = await $fetch<{ token: string; tokenTTL: number }>('/api/auth/signIn', {
      method: 'POST',
      headers: baseHeaders,
      body: { username, password, rememberMe }
    })
    token.value = res.token
    const cookie = useCookie('retail_jwt', { sameSite: 'lax', maxAge: res.tokenTTL })
    cookie.value = res.token
    // профиль запрашиваем с явным токеном — не полагаемся на cookie
    profile.value = await $fetch<Profile>('/api/auth/profile', {
      headers: { ...baseHeaders, Authorization: `Bearer ${res.token}` }
    })
  }

  async function loadProfile() {
    if (profile.value) return profile.value
    if (!token.value) return null
    try {
      profile.value = await $fetch<Profile>('/api/auth/profile', {
        headers: { ...baseHeaders, Authorization: `Bearer ${token.value}` }
      })
    } catch {
      profile.value = null
    }
    return profile.value
  }

  async function signOut() {
    try {
      await useApi()('/auth/signOut', { method: 'POST' })
    } catch {
      // сессия могла уже истечь — выходим в любом случае
    }
    token.value = null
    useCookie('retail_jwt').value = null
    profile.value = null
    await navigateTo('/login')
  }

  return { token, profile, signIn, signOut, loadProfile }
}
