<script setup lang="ts">
const items = [
  { to: '/', label: 'Главная', icon: 'home' },
  { to: '/products', label: 'Товары', icon: 'box' },
  { to: '/sales', label: 'Продажи', icon: 'cart' },
  { to: '/inventory', label: 'Инвентаризация', icon: 'clipboard' },
  { to: '/tasks', label: 'Задания', icon: 'tasks', badge: 12 },
  { to: '/reports', label: 'Отчёты и аналитика', icon: 'chart' },
  { to: '/users', label: 'Пользователи и роли', icon: 'users' },
  { to: '/journal', label: 'Журнал операций', icon: 'clock' },
  { to: '/settings', label: 'Настройки', icon: 'gear' }
]
</script>

<template>
  <aside class="sidebar">
    <div class="sidebar__logo">Sairkon</div>
    <nav class="sidebar__nav">
      <NuxtLink
        v-for="item in items"
        :key="item.to"
        :to="item.to"
        class="nav-item"
        active-class="nav-item--active"
      >
        <AppIcon :name="item.icon" :size="21" />
        <span class="nav-item__label">{{ item.label }}</span>
        <span v-if="item.badge" class="nav-item__badge">{{ item.badge }}</span>
      </NuxtLink>
    </nav>
  </aside>
</template>

<style scoped>
.sidebar {
  width: 264px;
  flex-shrink: 0;
  background: linear-gradient(180deg, #1b1524 0%, #15111c 100%);
  color: var(--sidebar-text);
  display: flex;
  flex-direction: column;
  padding: 20px 14px;
  position: sticky;
  top: 0;
  height: 100vh;
  overflow-y: auto;
}

.sidebar__logo {
  font-size: 22px;
  font-weight: 800;
  color: #fff;
  padding: 6px 14px 24px;
  letter-spacing: -0.01em;
}

.sidebar__nav {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border-radius: 12px;
  font-size: 15px;
  font-weight: 500;
  transition: background 0.15s, color 0.15s;
}

.nav-item:hover {
  background: rgba(255, 255, 255, 0.06);
  color: #fff;
}

.nav-item--active {
  background: linear-gradient(90deg, rgba(139, 92, 246, 0.9), rgba(124, 58, 237, 0.55));
  color: #fff;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.12);
}

.nav-item__label {
  flex: 1;
}

.nav-item__badge {
  background: #8b2ff5;
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  min-width: 24px;
  height: 22px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  padding: 0 7px;
}
</style>
