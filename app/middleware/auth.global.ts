export default defineNuxtRouteMiddleware((to) => {
  if (to.path === '/login') return
  const token = useAuthToken()
  if (!token.value) {
    return navigateTo('/login')
  }
})
