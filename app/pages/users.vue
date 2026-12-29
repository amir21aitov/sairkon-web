<script setup lang="ts">
import type { Paged, Role, Staff, StaffSession } from '~/types/api'

const api = useApi()

const { data, pending } = await useAsyncData(
  'users-page',
  async () => {
    const [staffRes, rolesRes, sessions] = await Promise.all([
      api<Paged<Staff>>('/auth/staffs?limit=50&page=1'),
      api<Paged<Role>>('/auth/roles?limit=50&page=1&search'),
      api<StaffSession[]>('/auth/staffs/sessions').catch(() => [] as StaffSession[])
    ])
    return { staff: staffRes.data, total: staffRes.meta.total, roles: rolesRes.data, sessions }
  },
  { server: false }
)

const staff = computed(() => data.value?.staff ?? [])
const roles = computed(() => data.value?.roles ?? [])
const activeSessions = computed(() => data.value?.sessions?.length ?? 0)

function initials(name: string) {
  return name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

function roleCount(role: Role) {
  return staff.value.filter((s) => s.role?.id === role.id).length
}
</script>

<template>
  <div>
    <header class="head">
      <h1 class="page-title">Пользователи и роли</h1>
      <TopUser />
    </header>

    <section class="stats">
      <StatCard icon="users" label="Сотрудников" :value="String(data?.total ?? 0)" tone="purple" />
      <StatCard icon="gear" label="Ролей" :value="String(roles.length)" tone="blue" />
      <StatCard icon="clock" label="Активных сессий" :value="String(activeSessions)" tone="green" />
    </section>

    <div class="grid">
      <div class="card staff-card">
        <h2 class="card-title">Сотрудники</h2>
        <table class="table">
          <thead>
            <tr>
              <th>Сотрудник</th>
              <th>Логин</th>
              <th>Роль</th>
              <th>Контакт</th>
              <th>Статус</th>
            </tr>
          </thead>
          <TransitionGroup tag="tbody" name="rows">
            <tr v-if="pending" key="__loading">
              <td colspan="5" class="state">Загрузка…</td>
            </tr>
            <tr v-for="s in staff" :key="s.id">
              <td>
                <div class="person">
                  <span class="person__avatar">{{ initials(s.name) }}</span>
                  <span class="person__name">{{ s.name }}</span>
                </div>
              </td>
              <td class="mono">{{ s.username }}</td>
              <td>
                <span v-if="s.role" class="badge badge--purple">{{ s.role.name }}</span>
                <span v-else class="muted">—</span>
              </td>
              <td>{{ s.contact ?? '—' }}</td>
              <td>
                <span v-if="s.is_delete" class="badge badge--red">Удалён</span>
                <span v-else class="badge badge--green">Активен</span>
              </td>
            </tr>
          </TransitionGroup>
        </table>
      </div>

      <div class="card roles-card">
        <h2 class="card-title">Роли</h2>
        <ul class="roles">
          <li v-for="r in roles" :key="r.id">
            <span class="roles__icon"><AppIcon name="gear" :size="18" /></span>
            <span class="roles__name">{{ r.name }}</span>
            <span class="roles__count">{{ roleCount(r) }} чел.</span>
          </li>
          <li v-if="!pending && !roles.length" class="state">Ролей нет</li>
        </ul>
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

.stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  margin-bottom: 22px;
}

.grid {
  display: grid;
  grid-template-columns: 1.6fr 1fr;
  gap: 20px;
  align-items: start;
}

.staff-card,
.roles-card {
  padding: 22px 10px 12px;
}

.card-title {
  font-size: 20px;
  font-weight: 800;
  padding: 0 16px 14px;
}

.state {
  text-align: center;
  color: var(--text-soft);
  padding: 28px 0;
}

.person {
  display: flex;
  align-items: center;
  gap: 10px;
}

.person__avatar {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: var(--accent-soft);
  color: var(--accent-2);
  font-size: 13px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.person__name {
  font-weight: 600;
}

.mono {
  font-variant-numeric: tabular-nums;
  color: var(--text-soft);
}

.muted {
  color: var(--text-faint);
}

.roles {
  list-style: none;
  padding: 0 16px 10px;
}

.roles li {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 13px 0;
  border-bottom: 1px solid var(--border);
}

.roles li:last-child {
  border-bottom: none;
}

.roles__icon {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background: var(--accent-soft);
  color: var(--accent-2);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.roles__name {
  flex: 1;
  font-weight: 600;
}

.roles__count {
  color: var(--text-soft);
  font-size: 14px;
}

@media (max-width: 1280px) {
  .grid {
    grid-template-columns: 1fr;
  }
}
</style>
