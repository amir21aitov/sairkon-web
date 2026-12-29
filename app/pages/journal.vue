<script setup lang="ts">
import type { StaffSession } from '~/types/api'

const api = useApi()

const { data: sessions, pending, refresh } = await useAsyncData(
  'sessions',
  () => api<StaffSession[]>('/auth/staffs/sessions'),
  { server: false }
)

const current = computed(() => sessions.value?.filter((s) => s.isCurrent).length ?? 0)

function deviceLabel(s: StaffSession) {
  const d = s.staff.device?.name
  const b = s.staff.browser?.name
  const parts = [d, b].filter((x) => x && x !== 'UNKNOWN')
  return parts.length ? parts.join(' · ') : 'Неизвестное устройство'
}
</script>

<template>
  <div>
    <header class="head">
      <h1 class="page-title">Журнал операций</h1>
      <TopUser />
    </header>

    <section class="stats">
      <StatCard icon="clock" label="Активных сессий" :value="String(sessions?.length ?? 0)" tone="purple" />
      <StatCard icon="check-circle" label="Текущая сессия" :value="String(current)" tone="green" />
    </section>

    <div class="card">
      <div class="card-head">
        <h2 class="card-title">Сессии входа</h2>
        <button class="btn-ghost" @click="refresh()"><AppIcon name="refresh" :size="17" /> Обновить</button>
      </div>
      <table class="table">
        <thead>
          <tr>
            <th>Пользователь</th>
            <th>Устройство</th>
            <th>IP-адрес</th>
            <th>Вход</th>
            <th>Последняя активность</th>
            <th>Истекает</th>
            <th />
          </tr>
        </thead>
        <TransitionGroup tag="tbody" name="rows">
          <tr v-if="pending" key="__loading">
            <td colspan="7" class="state">Загрузка…</td>
          </tr>
          <tr v-else-if="!sessions?.length" key="__empty">
            <td colspan="7" class="state">Активных сессий нет</td>
          </tr>
          <tr v-for="s in sessions ?? []" :key="s.sId">
            <td>
              <div class="user">
                <span class="user__avatar"><AppIcon name="users" :size="16" /></span>
                <span class="user__name">{{ s.staff.username }}</span>
              </div>
            </td>
            <td class="soft">{{ deviceLabel(s) }}</td>
            <td class="mono">{{ s.staff.ipV4 }}</td>
            <td>{{ fmtDateTime(s.loginAt) }}</td>
            <td>{{ fmtDateTime(s.lastSyncAt) }}</td>
            <td>{{ fmtDateTime(s.expiredAt) }}</td>
            <td>
              <span v-if="s.isCurrent" class="badge badge--green">Текущая</span>
            </td>
          </tr>
        </TransitionGroup>
      </table>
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

.stats {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 420px));
  gap: 20px;
  margin-bottom: 22px;
}

.card {
  padding: 22px 10px 14px;
}

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px 16px;
}

.card-title {
  font-size: 20px;
  font-weight: 800;
}

.card-head .btn-ghost {
  box-shadow: inset 0 0 0 1px var(--border);
}

.state {
  text-align: center;
  color: var(--text-soft);
  padding: 32px 0;
}

.user {
  display: flex;
  align-items: center;
  gap: 10px;
}

.user__avatar {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: var(--accent-soft);
  color: var(--accent-2);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.user__name {
  font-weight: 600;
}

.soft {
  color: var(--text-soft);
}

.mono {
  font-variant-numeric: tabular-nums;
}
</style>
