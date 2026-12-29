<script setup lang="ts">
const { profile, loadProfile, signOut } = useAuth()
onMounted(() => {
  loadProfile()
})
</script>

<template>
  <div class="top-user">
    <button class="bell" aria-label="Уведомления">
      <AppIcon name="bell" :size="21" />
      <span class="bell__dot" />
    </button>
    <div class="profile">
      <span class="profile__avatar">
        <AppIcon name="users" :size="18" />
      </span>
      <span class="profile__name">{{ profile?.name ?? '…' }}</span>
      <span v-if="profile?.role" class="profile__role">{{ profile.role }}</span>
    </div>
    <button class="logout" title="Выйти" @click="signOut()">
      <AppIcon name="chevron-r" :size="16" />
      Выйти
    </button>
  </div>
</template>

<style scoped>
.top-user {
  display: flex;
  align-items: center;
  gap: 18px;
}

.bell {
  position: relative;
  color: var(--text);
  display: flex;
}

.bell__dot {
  position: absolute;
  top: -2px;
  right: -2px;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--accent);
  border: 2px solid var(--bg);
}

.profile {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 600;
  font-size: 15px;
}

.profile__avatar {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: #e5e2ef;
  color: var(--text-soft);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.profile__name {
  white-space: nowrap;
}

.profile__role {
  font-size: 12.5px;
  color: var(--text-soft);
  font-weight: 500;
  background: var(--card);
  border-radius: 999px;
  padding: 3px 10px;
  box-shadow: var(--shadow);
}

.logout {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--text-soft);
  transition: color 0.15s;
}

.logout:hover {
  color: var(--red);
}
</style>
