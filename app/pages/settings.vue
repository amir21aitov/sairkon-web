<script setup lang="ts">
import type { SystemSettings } from '~/types/api'

const api = useApi()
const { profile, loadProfile } = useAuth()
onMounted(() => {
  loadProfile()
})

const { data: system, pending } = await useAsyncData(
  'system-settings',
  () => api<SystemSettings>('/config/system/settings'),
  { server: false }
)

const pricingLabels: Record<string, string> = {
  LAST: 'По последней цене закупки',
  FIFO: 'FIFO (первым пришёл — первым ушёл)',
  AVG: 'По средней себестоимости'
}

const taxLabels: Record<string, string> = {
  STS: 'Упрощённая (УСН)',
  OSN: 'Общая (ОСН)'
}

// смена пароля
const newPassword = ref('')
const confirmPassword = ref('')
const pwSaving = ref(false)
const pwMessage = ref('')
const pwError = ref('')

async function changePassword() {
  pwMessage.value = ''
  pwError.value = ''
  if (newPassword.value.length < 6) {
    pwError.value = 'Пароль должен быть не короче 6 символов'
    return
  }
  if (newPassword.value !== confirmPassword.value) {
    pwError.value = 'Пароли не совпадают'
    return
  }
  pwSaving.value = true
  try {
    await api('/auth/profile/changePassword', {
      method: 'PATCH',
      body: { password: newPassword.value }
    })
    pwMessage.value = 'Пароль изменён'
    newPassword.value = ''
    confirmPassword.value = ''
  } catch {
    pwError.value = 'Не удалось изменить пароль'
  } finally {
    pwSaving.value = false
  }
}
</script>

<template>
  <div>
    <header class="head">
      <h1 class="page-title">Настройки</h1>
      <TopUser />
    </header>

    <div class="grid">
      <div class="card block">
        <h2 class="card-title">Профиль</h2>
        <dl class="props">
          <div class="props__row">
            <dt>Имя</dt>
            <dd>{{ profile?.name ?? '—' }}</dd>
          </div>
          <div class="props__row">
            <dt>Логин</dt>
            <dd>{{ profile?.username ?? '—' }}</dd>
          </div>
          <div class="props__row">
            <dt>Роль</dt>
            <dd>
              <span v-if="profile?.role" class="badge badge--purple">{{ profile.role }}</span>
              <span v-else>—</span>
            </dd>
          </div>
          <div class="props__row">
            <dt>Язык</dt>
            <dd>{{ profile?.language === 'ru' ? 'Русский' : profile?.language === 'en' ? 'English' : (profile?.language ?? '—') }}</dd>
          </div>
        </dl>
      </div>

      <div class="card block">
        <h2 class="card-title">Система</h2>
        <div v-if="pending" class="state">Загрузка…</div>
        <dl v-else-if="system" class="props">
          <div class="props__row">
            <dt>Метод ценообразования</dt>
            <dd>{{ pricingLabels[system.pricingMethod] ?? system.pricingMethod }}</dd>
          </div>
          <div class="props__row">
            <dt>Налоговая система</dt>
            <dd>{{ taxLabels[system.taxSys.name] ?? system.taxSys.name }}</dd>
          </div>
          <div class="props__row">
            <dt>НДС</dt>
            <dd>
              <span v-if="system.taxSys.ndsOn" class="badge badge--green">Включён, {{ system.taxSys.ndsValue }}%</span>
              <span v-else class="badge">Выключен</span>
            </dd>
          </div>
          <div class="props__row">
            <dt>Формат чисел</dt>
            <dd class="mono">1{{ system.numberVisual.thousands }}234{{ system.numberVisual.decimals }}56</dd>
          </div>
        </dl>
      </div>

      <div class="card block">
        <h2 class="card-title">Смена пароля</h2>
        <form class="pwform" @submit.prevent="changePassword">
          <label class="field">
            <span class="field__label">Новый пароль</span>
            <input v-model="newPassword" type="password" autocomplete="new-password" placeholder="Минимум 6 символов" />
          </label>
          <label class="field">
            <span class="field__label">Повторите пароль</span>
            <input v-model="confirmPassword" type="password" autocomplete="new-password" placeholder="Ещё раз" />
          </label>
          <p v-if="pwError" class="msg msg--err">{{ pwError }}</p>
          <p v-if="pwMessage" class="msg msg--ok">{{ pwMessage }}</p>
          <button type="submit" class="btn-primary" :disabled="pwSaving || !newPassword">
            {{ pwSaving ? 'Сохраняем…' : 'Изменить пароль' }}
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<style scoped>
.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 26px;
}

.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  align-items: start;
}

.block {
  padding: 24px 26px;
}

.card-title {
  font-size: 19px;
  font-weight: 800;
  margin-bottom: 16px;
}

.state {
  color: var(--text-soft);
  padding: 16px 0;
}

.props {
  display: flex;
  flex-direction: column;
}

.props__row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding: 11px 0;
  border-bottom: 1px solid var(--border);
}

.props__row:last-child {
  border-bottom: none;
}

.props__row dt {
  color: var(--text-soft);
  font-size: 14px;
}

.props__row dd {
  font-weight: 600;
  font-size: 14.5px;
  text-align: right;
}

.mono {
  font-variant-numeric: tabular-nums;
}

.pwform {
  display: flex;
  flex-direction: column;
  gap: 14px;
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
  padding: 11px 14px;
  font-size: 14.5px;
  outline: none;
  background: var(--bg-soft);
  transition: border-color 0.15s, background 0.15s;
}

.field input:focus {
  border-color: var(--accent);
  background: #fff;
}

.msg {
  font-size: 14px;
  font-weight: 600;
}

.msg--err {
  color: var(--red);
}

.msg--ok {
  color: var(--green);
}

.pwform .btn-primary {
  justify-content: center;
}

.pwform .btn-primary:disabled {
  opacity: 0.55;
  box-shadow: none;
  cursor: default;
}

@media (max-width: 1280px) {
  .grid {
    grid-template-columns: 1fr;
  }
}
</style>
