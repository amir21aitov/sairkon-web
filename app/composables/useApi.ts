import type { $Fetch } from 'nitropack'

/** $fetch c baseURL /api, JWT и обработкой 401. */
export function useApi(): $Fetch {
  const token = useAuthToken()

  return $fetch.create({
    baseURL: '/api',
    headers: {
      Accept: 'application/json',
      'Accept-Language': 'ru',
      Timezone: 'Asia/Tashkent'
    },
    onRequest({ options }) {
      if (token.value) {
        options.headers.set('Authorization', `Bearer ${token.value}`)
      }
    },
    onResponseError({ response }) {
      if (response.status === 401) {
        token.value = null
        useCookie('retail_jwt').value = null
        navigateTo('/login')
      }
    }
  }) as $Fetch
}
