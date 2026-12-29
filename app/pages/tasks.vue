<script setup lang="ts">
const tasks = [
  {
    title: 'Наклеить этикетки для Uzum Market',
    subtitle: 'Шампунь L’Oreal Elseve 400 мл',
    type: 'Этикетки',
    typeTone: 'badge--purple',
    typeIcon: 'barcode',
    place: 'Центральный склад',
    qty: '30 шт.',
    status: 'work',
    progress: { done: 12, total: 30 },
    initials: 'АА',
    person: 'Ахмедов А.',
    due: 'Сегодня, 18:00',
    overdue: true,
    emoji: '🧴',
    from: '#fce7f3',
    to: '#f9a8d4'
  },
  {
    title: 'Отправить товар на ПВЗ Wildberries',
    subtitle: 'Заказ №WB-45821 (8 позиций)',
    type: 'Отгрузка',
    typeTone: 'badge--blue',
    typeIcon: 'truck',
    place: 'Склад WB',
    qty: '8 поз.',
    status: 'work',
    initials: 'КБ',
    person: 'Каримов Б.',
    due: 'Сегодня, 16:00',
    overdue: true,
    emoji: '📦',
    from: '#fef3c7',
    to: '#fcd34d'
  },
  {
    title: 'Наклеить этикетки для WB',
    subtitle: 'Крем для лица Garnier 50 мл',
    type: 'Этикетки',
    typeTone: 'badge--purple',
    typeIcon: 'barcode',
    place: 'Магазин Юнусабад',
    qty: '50 шт.',
    status: 'review',
    initials: 'ИБ',
    person: 'Икрамова Б.',
    due: 'Сегодня, 15:00',
    overdue: true,
    emoji: '🫧',
    from: '#dcfce7',
    to: '#86efac'
  },
  {
    title: 'Подготовить партию для Ozon',
    subtitle: 'Зубная паста SPLAT 100 мл',
    type: 'Комплектация',
    typeTone: 'badge--purple',
    typeIcon: 'package',
    place: 'Центральный склад',
    qty: '24 шт.',
    status: 'work',
    progress: { done: 8, total: 24 },
    initials: 'АА',
    person: 'Ахмедов А.',
    due: 'Завтра, 12:00',
    overdue: false,
    emoji: '🪥',
    from: '#dbeafe',
    to: '#93c5fd'
  },
  {
    title: 'Распечатать и наклеить этикетки',
    subtitle: 'Парфюм Maybelline 30 мл',
    type: 'Этикетки',
    typeTone: 'badge--purple',
    typeIcon: 'barcode',
    place: 'Магазин Чиланзар',
    qty: '20 шт.',
    status: 'done',
    initials: 'КБ',
    person: 'Каримов Б.',
    due: 'Сегодня, 11:20',
    overdue: false,
    emoji: '🌸',
    from: '#ffe4e6',
    to: '#fda4af'
  }
]
</script>

<template>
  <div>
    <header class="head">
      <h1 class="page-title">Задания</h1>
      <TopUser />
    </header>

    <section class="stats">
      <StatCard icon="clipboard" label="Всего задач" value="12" tone="purple" />
      <StatCard icon="play" label="В работе" value="6" tone="blue" />
      <StatCard icon="check-circle" label="Выполнено" value="5" tone="green" />
      <StatCard icon="clock" label="На проверке" value="1" tone="orange" />
      <StatCard icon="warning" label="Просрочено" value="0" tone="red" />
    </section>

    <div class="card main-card">
      <div class="toolbar">
        <button class="select"><AppIcon name="store" :size="17" /> Все магазины <AppIcon name="chevron" :size="15" /></button>
        <button class="select"><AppIcon name="tasks" :size="17" /> Все типы задач <AppIcon name="chevron" :size="15" /></button>
        <button class="select"><AppIcon name="calendar" :size="17" /> На сегодня <AppIcon name="chevron" :size="15" /></button>
        <button class="select"><AppIcon name="clock" :size="17" /> Все статусы <AppIcon name="chevron" :size="15" /></button>
        <div class="toolbar__spacer" />
        <button class="btn-primary"><AppIcon name="plus" :size="17" /> Создать задачу</button>
      </div>

      <table class="table">
        <thead>
          <tr>
            <th class="th-check"><span class="checkbox" /></th>
            <th class="th-task">Задача</th>
            <th>Тип</th>
            <th>Магазин / Склад</th>
            <th class="num">Кол-во</th>
            <th>Статус</th>
            <th>Ответственный</th>
            <th>Срок <span class="sort-icon">↓</span></th>
            <th />
          </tr>
        </thead>
        <tbody>
          <tr v-for="t in tasks" :key="t.title">
            <td><span class="checkbox" /></td>
            <td>
              <div class="task-cell">
                <ProductThumb :emoji="t.emoji" :from="t.from" :to="t.to" :size="46" />
                <div>
                  <div class="task-cell__title">{{ t.title }}</div>
                  <div class="task-cell__sub">{{ t.subtitle }}</div>
                </div>
              </div>
            </td>
            <td>
              <span class="badge" :class="t.typeTone">
                <AppIcon :name="t.typeIcon" :size="14" /> {{ t.type }}
              </span>
            </td>
            <td>
              <span class="place"><AppIcon name="pin" :size="15" /> {{ t.place }}</span>
            </td>
            <td class="num strong">{{ t.qty }}</td>
            <td>
              <div class="status">
                <span v-if="t.status === 'work'" class="badge badge--blue">▶ В работе</span>
                <span v-else-if="t.status === 'review'" class="badge badge--orange">✦ На проверке</span>
                <span v-else class="badge badge--green">✓ Выполнено</span>
                <template v-if="t.progress">
                  <span class="status__count">{{ t.progress.done }} / {{ t.progress.total }}</span>
                  <div class="status__track">
                    <div class="status__bar" :style="{ width: `${(t.progress.done / t.progress.total) * 100}%` }" />
                  </div>
                </template>
              </div>
            </td>
            <td>
              <div class="person">
                <span class="person__avatar">{{ t.initials }}</span>
                {{ t.person }}
              </div>
            </td>
            <td>
              <span class="due" :class="{ 'due--red': t.overdue }">{{ t.due }}</span>
            </td>
            <td><button class="action"><AppIcon name="dots" :size="18" /></button></td>
          </tr>
        </tbody>
      </table>

      <div class="table-footer">
        <span class="table-footer__info">Показано 1–5 из 12 задач</span>
        <AppPagination :pages="[1, 2, 3]" last="" :current="1" />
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
  grid-template-columns: repeat(5, 1fr);
  gap: 16px;
  margin-bottom: 22px;
}

.stats :deep(.stat) {
  padding: 18px 18px;
  gap: 12px;
}

.stats :deep(.stat__icon) {
  width: 50px;
  height: 50px;
}

.stats :deep(.stat__value) {
  font-size: 27px;
}

.main-card {
  padding: 18px 10px 14px;
}

.toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 10px 16px;
  flex-wrap: wrap;
}

.select {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  background: var(--bg-soft);
  border-radius: 12px;
  padding: 11px 16px;
  font-weight: 600;
  font-size: 14px;
}

.toolbar__spacer {
  flex: 1;
}

.th-check {
  width: 40px;
}

.th-task {
  width: 26%;
}

.checkbox {
  display: inline-block;
  width: 20px;
  height: 20px;
  border-radius: 6px;
  border: 2px solid #d4d1e0;
  vertical-align: middle;
}

.task-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.task-cell__title {
  font-weight: 700;
  font-size: 14.5px;
}

.task-cell__sub {
  font-size: 13px;
  color: var(--text-soft);
  margin-top: 2px;
}

.place {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--text-soft);
  font-size: 14px;
  white-space: nowrap;
}

.strong {
  font-weight: 700;
}

.status {
  min-width: 110px;
}

.status__count {
  font-size: 13px;
  color: var(--text-soft);
  margin-left: 8px;
}

.status__track {
  margin-top: 7px;
  height: 7px;
  border-radius: 999px;
  background: #e9e7f1;
  overflow: hidden;
}

.status__bar {
  height: 100%;
  border-radius: 999px;
  background: #2563eb;
}

.person {
  display: flex;
  align-items: center;
  gap: 10px;
  white-space: nowrap;
}

.person__avatar {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: var(--accent-soft);
  color: var(--accent-2);
  font-size: 12.5px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.due {
  font-weight: 600;
  white-space: nowrap;
}

.due--red {
  color: var(--red);
}

.action {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--text-soft);
}

.table-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 16px 4px;
}

.table-footer__info {
  color: var(--text-soft);
  font-size: 14.5px;
}
</style>
