<script setup lang="ts">
import type { CategoryNode, Named } from '~/types/api'

const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ close: []; created: [] }>()

const api = useApi()

const form = reactive({
  name: '',
  article: '',
  ikpu: '',
  categoryId: null as number | null,
  unitId: null as number | null,
  brandId: null as number | null,
  divisionId: null as number | null
})

const saving = ref(false)
const error = ref('')

// справочники грузим при первом открытии
const { data: options, execute: loadOptions, status } = useAsyncData(
  'product-options',
  async () => {
    const [tree, units, brands, divisions] = await Promise.all([
      api<CategoryNode[]>('/nomenclature/categories/tree?search='),
      api<Named[]>('/nomenclature/units/opt'),
      api<Named[]>('/nomenclature/brands/opt'),
      api<Named[]>('/nomenclature/divisions/opt')
    ])
    // дерево категорий -> плоский список с отступами
    const flat: { id: number; label: string }[] = []
    const walk = (nodes: CategoryNode[], depth: number) => {
      for (const n of nodes) {
        flat.push({ id: n.id, label: `${'— '.repeat(depth)}${n.name}` })
        walk(n.children ?? [], depth + 1)
      }
    }
    walk(tree, 0)
    return { categories: flat, units, brands, divisions }
  },
  { server: false, immediate: false }
)

watch(
  () => props.open,
  (v) => {
    if (v && status.value === 'idle') loadOptions()
    if (v) error.value = ''
  }
)

// автоподстановка единственного значения
watch(options, (opt) => {
  if (!opt) return
  if (form.unitId == null && opt.units.length === 1) form.unitId = opt.units[0]!.id
  if (form.divisionId == null && opt.divisions.length === 1) form.divisionId = opt.divisions[0]!.id
  if (form.categoryId == null && opt.categories.length === 1) form.categoryId = opt.categories[0]!.id
})

const valid = computed(
  () => form.name.trim().length > 0 && form.categoryId != null && form.unitId != null && form.divisionId != null
)

async function submit() {
  if (!valid.value || saving.value) return
  saving.value = true
  error.value = ''
  try {
    await api('/nomenclature/products/create', {
      method: 'POST',
      body: {
        categoryId: form.categoryId,
        divisionId: form.divisionId,
        unitId: form.unitId,
        brandId: form.brandId,
        name: form.name.trim(),
        article: form.article.trim() || null,
        ikpu: form.ikpu.trim() || null,
        haveMatrixData: false
      }
    })
    form.name = ''
    form.article = ''
    form.ikpu = ''
    emit('created')
    emit('close')
  } catch (e: unknown) {
    const err = e as { response?: { status?: number; _data?: { message?: string } } }
    error.value =
      err.response?._data?.message === 'CONFLICT' || err.response?.status === 409
        ? 'Товар с таким названием или артикулом уже существует'
        : 'Не удалось создать товар. Проверьте поля и попробуйте снова.'
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <AppModal :open="open" title="Создать карточку товара" :width="620" @close="emit('close')">
    <form class="form" @submit.prevent="submit">
      <label class="field field--full">
        <span class="field__label">Наименование *</span>
        <input v-model="form.name" type="text" placeholder="Например: Бумага А4, 500 листов" />
      </label>

      <label class="field">
        <span class="field__label">Артикул (SKU)</span>
        <input v-model="form.article" type="text" placeholder="PAPER-A4" />
      </label>

      <label class="field">
        <span class="field__label">ИКПУ</span>
        <input v-model="form.ikpu" type="text" placeholder="Код налогового каталога" />
      </label>

      <label class="field">
        <span class="field__label">Категория *</span>
        <select v-model.number="form.categoryId">
          <option :value="null" disabled>Выберите категорию</option>
          <option v-for="c in options?.categories ?? []" :key="c.id" :value="c.id">{{ c.label }}</option>
        </select>
      </label>

      <label class="field">
        <span class="field__label">Ед. измерения *</span>
        <select v-model.number="form.unitId">
          <option :value="null" disabled>Выберите единицу</option>
          <option v-for="u in options?.units ?? []" :key="u.id" :value="u.id">{{ u.name }}</option>
        </select>
      </label>

      <label class="field">
        <span class="field__label">Бренд</span>
        <select v-model.number="form.brandId">
          <option :value="null">Без бренда</option>
          <option v-for="b in options?.brands ?? []" :key="b.id" :value="b.id">{{ b.name }}</option>
        </select>
      </label>

      <label class="field">
        <span class="field__label">Подразделение *</span>
        <select v-model.number="form.divisionId">
          <option :value="null" disabled>Выберите подразделение</option>
          <option v-for="d in options?.divisions ?? []" :key="d.id" :value="d.id">{{ d.name }}</option>
        </select>
      </label>

      <p v-if="error" class="form__error">{{ error }}</p>

      <div class="form__actions">
        <button type="button" class="btn-ghost" @click="emit('close')">Отмена</button>
        <button type="submit" class="btn-primary" :disabled="!valid || saving">
          {{ saving ? 'Создаём…' : 'Создать товар' }}
        </button>
      </div>
    </form>
  </AppModal>
</template>

<style scoped>
.form {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field--full {
  grid-column: 1 / -1;
}

.field__label {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--text-soft);
}

.field input,
.field select {
  border: 1.5px solid var(--border);
  border-radius: 12px;
  padding: 11px 14px;
  font-size: 14.5px;
  font-family: inherit;
  outline: none;
  background: var(--bg-soft);
  color: var(--text);
  transition: border-color 0.15s, background 0.15s;
}

.field input:focus,
.field select:focus {
  border-color: var(--accent);
  background: #fff;
}

.form__error {
  grid-column: 1 / -1;
  color: var(--red);
  font-size: 14px;
  font-weight: 600;
}

.form__actions {
  grid-column: 1 / -1;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 6px;
}

.form__actions .btn-ghost {
  box-shadow: inset 0 0 0 1px var(--border);
}

.form__actions .btn-primary:disabled {
  opacity: 0.55;
  cursor: default;
  box-shadow: none;
}
</style>
