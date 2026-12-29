<script setup lang="ts">
const props = defineProps<{ open: boolean; title: string; width?: number }>()
const emit = defineEmits<{ close: [] }>()

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') emit('close')
}
watch(
  () => props.open,
  (v) => {
    if (import.meta.client) {
      document.body.style.overflow = v ? 'hidden' : ''
      if (v) window.addEventListener('keydown', onKey)
      else window.removeEventListener('keydown', onKey)
    }
  }
)
onUnmounted(() => {
  if (import.meta.client) {
    document.body.style.overflow = ''
    window.removeEventListener('keydown', onKey)
  }
})
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="open" class="modal-overlay" @mousedown.self="emit('close')">
        <div class="modal" :style="{ maxWidth: `${width ?? 560}px` }" role="dialog" aria-modal="true">
          <header class="modal__head">
            <h2 class="modal__title">{{ title }}</h2>
            <button class="modal__close" aria-label="Закрыть" @click="emit('close')">✕</button>
          </header>
          <div class="modal__body">
            <slot />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 100;
  background: rgba(23, 18, 31, 0.55);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 7vh 20px 40px;
  overflow-y: auto;
}

.modal {
  width: 100%;
  background: var(--card);
  border-radius: 20px;
  box-shadow: 0 24px 60px rgba(20, 10, 50, 0.35);
}

.modal__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 22px 26px 0;
}

.modal__title {
  font-size: 20px;
  font-weight: 800;
  letter-spacing: -0.01em;
}

.modal__close {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: var(--bg-soft);
  color: var(--text-soft);
  font-size: 14px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background 0.15s, color 0.15s;
}

.modal__close:hover {
  background: var(--red-soft);
  color: var(--red);
}

.modal__body {
  padding: 18px 26px 26px;
}

/* transition */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s ease;
}

.modal-enter-active .modal,
.modal-leave-active .modal {
  transition: transform 0.22s ease, opacity 0.22s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .modal {
  transform: translateY(16px) scale(0.98);
  opacity: 0;
}

.modal-leave-to .modal {
  transform: translateY(8px);
  opacity: 0;
}
</style>
