<template>
  <div>
    <div class="tool-header">
      <h1 class="tool-title">Cron 表达式</h1>
      <p class="tool-desc">输入或选择 Cron 表达式，实时查看含义与未来执行时间。</p>
    </div>

    <!-- 表达式输入 -->
    <div class="cron-input-wrap" :class="{ invalid: !result.ok }">
      <input
        class="cron-input"
        v-model="expr"
        spellcheck="false"
        autocapitalize="off"
        placeholder="* * * * *"
      />
      <CopyButton :text="expr" />
    </div>

    <!-- 字段拆解 -->
    <div class="cron-fields">
      <div v-for="(f, i) in parts" :key="i" class="cron-field">
        <span class="field-value">{{ f.value || '–' }}</span>
        <span class="field-label">{{ f.label }}</span>
        <span class="field-range">{{ f.range }}</span>
      </div>
    </div>

    <!-- 人类可读描述 -->
    <div class="cron-desc" :class="{ error: !result.ok }">
      <svg v-if="result.ok" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="9" /><path d="m9 12 2 2 4-4" />
      </svg>
      <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="9" /><path d="M12 8v4M12 16h.01" />
      </svg>
      <span>{{ result.desc }}</span>
    </div>

    <div class="cron-bottom">
      <!-- 常用预设 -->
      <div class="card panel">
        <div class="panel-head">常用表达式</div>
        <div class="preset-list">
          <button
            v-for="p in presets"
            :key="p.expr"
            class="preset-item"
            :class="{ active: expr.trim() === p.expr }"
            @click="expr = p.expr"
          >
            <span class="preset-label">{{ p.label }}</span>
            <code class="preset-expr">{{ p.expr }}</code>
          </button>
        </div>
      </div>

      <!-- 下次执行时间 -->
      <div class="card panel">
        <div class="panel-head">
          <span>接下来 8 次执行</span>
          <span class="panel-sub">本地时区</span>
        </div>
        <ul v-if="result.runs.length" class="run-list">
          <li v-for="(r, i) in result.runs" :key="i" class="run-item">
            <span class="run-index">{{ i + 1 }}</span>
            <span class="run-time">{{ r }}</span>
            <span class="run-rel">{{ relative(r) }}</span>
          </li>
        </ul>
        <div v-else class="run-empty">表达式无效，无法计算执行时间</div>
      </div>
    </div>

    <!-- 语法速查 -->
    <div class="card legend">
      <div class="panel-head">语法速查</div>
      <div class="legend-grid">
        <div v-for="l in legend" :key="l.sym" class="legend-row">
          <code class="legend-sym">{{ l.sym }}</code>
          <span class="legend-desc">{{ l.desc }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import cronstrue from 'cronstrue'
import 'cronstrue/locales/zh_CN'
import cronParser from 'cron-parser'
import CopyButton from '@/components/common/CopyButton.vue'

const expr = ref('*/5 * * * *')

const fieldDefs = [
  { label: '分钟', range: '0-59' },
  { label: '小时', range: '0-23' },
  { label: '日', range: '1-31' },
  { label: '月', range: '1-12' },
  { label: '星期', range: '0-6' },
]

const parts = computed(() => {
  const p = expr.value.trim().split(/\s+/)
  return fieldDefs.map((d, i) => ({ ...d, value: p[i] ?? '' }))
})

const WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
const pad = (n: number) => String(n).padStart(2, '0')
function formatDate(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${
    WEEKDAYS[d.getDay()]
  } ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

const result = computed(() => {
  const e = expr.value.trim()
  if (!e) return { ok: false, desc: '请输入 Cron 表达式', runs: [] as string[] }

  let runs: string[] = []
  let runError = ''
  try {
    const it = cronParser.parseExpression(e, { currentDate: new Date() })
    for (let i = 0; i < 8; i++) runs.push(formatDate(it.next().toDate()))
  } catch (err: unknown) {
    runError = (err instanceof Error ? err.message : String(err)).replace(/^Error:?\s*/, '')
  }

  let desc = ''
  try {
    desc = cronstrue.toString(e, { locale: 'zh_CN', use24HourTimeFormat: true })
  } catch {
    desc = ''
  }

  if (runError) {
    return { ok: false, desc: `无效的表达式：${runError}`, runs: [] }
  }
  return { ok: true, desc: desc || '有效的表达式', runs }
})

function relative(timeStr: string): string {
  // timeStr 形如 2026-06-23 周二 14:30:00，去掉星期再解析
  const clean = timeStr.replace(/周[日一二三四五六]\s*/, '')
  const target = new Date(clean).getTime()
  const diff = target - Date.now()
  if (diff <= 0) return '即将'
  const min = Math.round(diff / 60000)
  if (min < 60) return `${min} 分钟后`
  const hr = Math.round(min / 60)
  if (hr < 24) return `${hr} 小时后`
  const day = Math.round(hr / 24)
  return `${day} 天后`
}

const presets = [
  { label: '每分钟', expr: '* * * * *' },
  { label: '每 5 分钟', expr: '*/5 * * * *' },
  { label: '每 15 分钟', expr: '*/15 * * * *' },
  { label: '每 30 分钟', expr: '*/30 * * * *' },
  { label: '每小时', expr: '0 * * * *' },
  { label: '每天午夜', expr: '0 0 * * *' },
  { label: '每天 9:00', expr: '0 9 * * *' },
  { label: '工作日 9:00', expr: '0 9 * * 1-5' },
  { label: '每周一 9:00', expr: '0 9 * * 1' },
  { label: '每月 1 号 0 点', expr: '0 0 1 * *' },
  { label: '每月最后一天', expr: '0 0 28-31 * *' },
  { label: '每年元旦', expr: '0 0 1 1 *' },
]

const legend = [
  { sym: '*', desc: '任意值（每一个）' },
  { sym: ',', desc: '值列表，如 1,3,5' },
  { sym: '-', desc: '范围，如 1-5' },
  { sym: '/', desc: '步长，如 */5 表示每 5' },
  { sym: '0-59', desc: '分钟字段取值范围' },
  { sym: '0-6', desc: '星期，0 和 7 都表示周日' },
]
</script>

<style scoped>
.cron-input-wrap {
  display: flex;
  align-items: center;
  gap: 12px;
  background: var(--code-bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 10px 14px;
  transition: border-color var(--transition-fast);
}
.cron-input-wrap:focus-within {
  border-color: var(--accent);
}
.cron-input-wrap.invalid {
  border-color: var(--error);
}
.cron-input {
  flex: 1;
  background: none;
  border: none;
  outline: none;
  font-family: var(--font-mono);
  font-size: 22px;
  font-weight: 500;
  letter-spacing: 0.1em;
  color: var(--text-primary);
}
.cron-input::placeholder {
  color: var(--text-tertiary);
}

.cron-fields {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 8px;
  margin-top: 12px;
}
.cron-field {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 10px 6px;
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
}
.field-value {
  font-family: var(--font-mono);
  font-size: 16px;
  font-weight: 600;
  color: var(--accent-text);
}
.field-label {
  font-size: 12px;
  color: var(--text-primary);
}
.field-range {
  font-size: 10px;
  color: var(--text-tertiary);
  font-family: var(--font-mono);
}

.cron-desc {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 16px;
  padding: 14px 16px;
  background: var(--success-subtle);
  border: 1px solid var(--success);
  border-radius: var(--radius-md);
  color: var(--success);
  font-size: 15px;
  font-weight: 500;
}
.cron-desc.error {
  background: var(--error-subtle);
  border-color: var(--error);
  color: var(--error);
}
.cron-desc svg {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
}

.cron-bottom {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-top: 16px;
}
.panel {
  padding: 0;
}
.panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid var(--border);
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
}
.panel-sub {
  font-size: 11px;
  font-weight: 400;
  color: var(--text-tertiary);
}

.preset-list {
  display: flex;
  flex-direction: column;
  padding: 6px;
}
.preset-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 12px;
  border: none;
  background: transparent;
  border-radius: var(--radius-sm);
  text-align: left;
  transition: background var(--transition-fast);
}
.preset-item:hover {
  background: var(--bg-hover);
}
.preset-item.active {
  background: var(--accent-subtle);
}
.preset-item.active .preset-label {
  color: var(--accent-text);
}
.preset-label {
  font-size: 13px;
  color: var(--text-primary);
}
.preset-expr {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--text-tertiary);
}

.run-list {
  padding: 6px;
}
.run-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  border-radius: var(--radius-sm);
}
.run-item:hover {
  background: var(--bg-hover);
}
.run-index {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-elevated);
  border-radius: 50%;
  font-size: 11px;
  color: var(--text-tertiary);
}
.run-time {
  flex: 1;
  font-family: var(--font-mono);
  font-size: 13px;
  color: var(--text-primary);
}
.run-rel {
  font-size: 12px;
  color: var(--text-tertiary);
}
.run-empty {
  padding: 24px 16px;
  text-align: center;
  color: var(--text-tertiary);
  font-size: 13px;
}

.legend {
  margin-top: 16px;
  padding: 0;
}
.legend-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 4px 16px;
  padding: 12px 16px;
}
.legend-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 4px 0;
}
.legend-sym {
  min-width: 44px;
  font-family: var(--font-mono);
  font-size: 13px;
  font-weight: 600;
  color: var(--accent-text);
}
.legend-desc {
  font-size: 12px;
  color: var(--text-secondary);
}

@media (max-width: 860px) {
  .cron-bottom {
    grid-template-columns: 1fr;
  }
  .legend-grid {
    grid-template-columns: 1fr;
  }
}
</style>
