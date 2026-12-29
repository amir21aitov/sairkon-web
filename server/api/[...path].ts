import { joinURL, withQuery } from 'ufo'

/**
 * Прокси всех запросов /api/** на бэкенд retail API.
 *
 * Зачем: сессионная cookie sfAccessSid у бэкенда HttpOnly + SameSite=Lax,
 * напрямую с другого origin браузер её не отправит. Через same-origin
 * прокси cookie живёт на домене фронта и ходит в каждый запрос.
 * Заодно статичный клиентский токен (нужен для signIn/refresh) хранится
 * только на сервере и не попадает в браузер.
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const path = (event.context.params?.path as string) ?? ''
  const query = getQuery(event)
  const target = withQuery(joinURL(config.apiBase, path), query)

  const headers: Record<string, string> = {}
  // клиентский токен подставляем на сервере
  if (path === 'auth/signIn' || path === 'auth/refresh') {
    headers.authorization = `Bearer ${config.apiClientToken}`
  }

  return proxyRequest(event, target, {
    headers,
    // cookie sfRefreshSid у бэкенда привязана к /auth/refresh —
    // переписываем путь под наш префикс /api
    cookiePathRewrite: {
      '/auth/refresh': '/api/auth/refresh'
    }
  })
})
