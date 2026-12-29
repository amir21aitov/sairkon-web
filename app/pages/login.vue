<script setup lang="ts">
definePageMeta({ layout: false })

const { signIn } = useAuth()
const username = ref('')
const password = ref('')
const loading = ref(false)
const error = ref('')

async function submit() {
  if (!username.value || !password.value || loading.value) return
  loading.value = true
  error.value = ''
  try {
    await signIn(username.value, password.value)
    await navigateTo('/')
  } catch (e: unknown) {
    const err = e as { response?: { status?: number } }
    error.value =
      err.response?.status === 401 || err.response?.status === 403
        ? 'Неверный логин или пароль'
        : 'Не удалось войти. Попробуйте ещё раз.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login">
    <form class="login__card card" @submit.prevent="submit">
      <div class="login__logo">Sairkon</div>
      <h1 class="login__title">Вход в панель управления</h1>

      <label class="field">
        <span class="field__label">Логин</span>
        <input v-model="username" type="text" autocomplete="username" placeholder="admin" />
      </label>

      <label class="field">
        <span class="field__label">Пароль</span>
        <input v-model="password" type="password" autocomplete="current-password" placeholder="••••••••" />
      </label>

      <p v-if="error" class="login__error">{{ error }}</p>

      <button type="submit" class="btn-primary login__submit" :disabled="loading">
        {{ loading ? 'Входим…' : 'Войти' }}
      </button>
    </form>
  </div>
</template>

<style scoped>
.login {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background:
    radial-gradient(800px 400px at 20% 0%, rgba(139, 47, 245, 0.12), transparent),
    radial-gradient(700px 400px at 90% 100%, rgba(37, 99, 235, 0.1), transparent),
    var(--bg);
  padding: 24px;
}

.login__card {
  width: 100%;
  max-width: 400px;
  padding: 36px 34px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.login__logo {
  font-size: 26px;
  font-weight: 900;
  color: var(--accent-2);
  letter-spacing: -0.02em;
}

.login__title {
  font-size: 19px;
  font-weight: 700;
  margin-bottom: 6px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field__label {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--text-soft);
}

.field input {
  border: 1.5px solid var(--border);
  border-radius: 12px;
  padding: 12px 14px;
  font-size: 15px;
  outline: none;
  background: var(--bg-soft);
  transition: border-color 0.15s;
}

.field input:focus {
  border-color: var(--accent);
  background: #fff;
}

.login__error {
  color: var(--red);
  font-size: 14px;
  font-weight: 600;
}

.login__submit {
  justify-content: center;
  margin-top: 4px;
}

.login__submit:disabled {
  opacity: 0.6;
  cursor: default;
}
</style>
