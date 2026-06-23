<template>
  <div>
    <div class="tool-header">
      <h1 class="tool-title">时间戳转换</h1>
      <p class="tool-desc">Unix 时间戳与日期互转，支持秒/毫秒</p>
    </div>

    <!-- 当前时间戳 -->
    <div class="ts-current">
      <div>
        <div class="ts-current-label">当前时间戳（秒）</div>
        <div class="ts-current-value">{{ currentTimestamp }}</div>
      </div>
      <CopyButton :text="String(currentTimestamp)" />
    </div>

    <div class="ts-grid">
      <!-- 时间戳 → 日期 -->
      <div class="card ts-card">
        <h3>时间戳 → 日期</h3>
        <input
          v-model="tsInput"
          type="number"
          class="field-input"
          placeholder="输入时间戳"
          @input="onTsInput"
        />
        <div class="segmented" style="margin-top: 10px;">
          <button
            :class="{ active: tsUnit === 'seconds' }"
            @click="setUnit('seconds')"
          >
            秒
          </button>
          <button
            :class="{ active: tsUnit === 'milliseconds' }"
            @click="setUnit('milliseconds')"
          >
            毫秒
          </button>
        </div>

        <div v-if="tsResult" class="ts-result">
          <div class="result-row">
            <span class="result-label">ISO 8601</span>
            <span class="result-value">{{ tsResult.iso }}</span>
          </div>
          <div class="result-row">
            <span class="result-label">本地时间</span>
            <span class="result-value">{{ tsResult.locale }}</span>
          </div>
          <div class="result-row">
            <span class="result-label">相对时间</span>
            <span class="result-value">{{ tsResult.relative }}</span>
          </div>
        </div>
        <p v-else-if="tsInput !== ''" class="ts-hint">无效的时间戳</p>
      </div>

      <!-- 日期 → 时间戳 -->
      <div class="card ts-card">
        <h3>日期 → 时间戳</h3>
        <input
          v-model="dateInput"
          type="datetime-local"
          step="1"
          class="field-input"
        />

        <div v-if="dateResult" class="ts-result">
          <div class="result-row">
            <span class="result-label">秒</span>
            <span class="result-value">
              {{ dateResult.seconds }}
              <CopyButton :text="String(dateResult.seconds)" />
            </span>
          </div>
          <div class="result-row">
            <span class="result-label">毫秒</span>
            <span class="result-value">
              {{ dateResult.milliseconds }}
              <CopyButton :text="String(dateResult.milliseconds)" />
            </span>
          </div>
        </div>
        <p v-else class="ts-hint">请选择日期与时间</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import CopyButton from '@/components/common/CopyButton.vue'

type Unit = 'seconds' | 'milliseconds'

interface TsResult {
  iso: string
  locale: string
  relative: string
}

interface DateResult {
  seconds: number
  milliseconds: number
}

// 当前时间戳（每秒更新）
const currentTimestamp = ref(Math.floor(Date.now() / 1000))
let timer: ReturnType<typeof setInterval> | undefined

// 时间戳 → 日期
const tsInput = ref<string>('')
const tsUnit = ref<Unit>('seconds')

// 日期 → 时间戳
const dateInput = ref<string>('')

function pad(n: number): string {
  return String(n).padStart(2, '0')
}

function formatLocale(date: Date): string {
  return (
    `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日 ` +
    `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
  )
}

function formatRelative(ms: number): string {
  const diff = Date.now() - ms
  const abs = Math.abs(diff)
  const suffix = diff >= 0 ? '前' : '后'

  const sec = Math.floor(abs / 1000)
  if (sec < 5) return '刚刚'
  if (sec < 60) return `${sec} 秒${suffix}`

  const min = Math.floor(sec / 60)
  if (min < 60) return `${min} 分钟${suffix}`

  const hour = Math.floor(min / 60)
  if (hour < 24) return `${hour} 小时${suffix}`

  const day = Math.floor(hour / 24)
  if (day < 30) return `${day} 天${suffix}`

  const month = Math.floor(day / 30)
  if (month < 12) return `${month} 个月${suffix}`

  const year = Math.floor(day / 365)
  return `${year} 年${suffix}`
}

const tsResult = computed<TsResult | null>(() => {
  if (tsInput.value === '') return null
  const raw = Number(tsInput.value)
  if (!Number.isFinite(raw)) return null

  const ms = tsUnit.value === 'seconds' ? raw * 1000 : raw
  const date = new Date(ms)
  if (Number.isNaN(date.getTime())) return null

  return {
    iso: date.toISOString(),
    locale: formatLocale(date),
    relative: formatRelative(ms),
  }
})

const dateResult = computed<DateResult | null>(() => {
  if (!dateInput.value) return null
  const ms = new Date(dateInput.value).getTime()
  if (Number.isNaN(ms)) return null
  return {
    seconds: Math.floor(ms / 1000),
    milliseconds: ms,
  }
})

// 自动检测：> 10^12 视为毫秒，否则视为秒
function onTsInput() {
  const raw = Number(tsInput.value)
  if (!Number.isFinite(raw)) return
  tsUnit.value = Math.abs(raw) > 1e12 ? 'milliseconds' : 'seconds'
}

function setUnit(unit: Unit) {
  tsUnit.value = unit
}

function toDatetimeLocal(date: Date): string {
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
  )
}

onMounted(() => {
  const now = new Date()
  // 默认填充为当前时间戳
  tsInput.value = String(Math.floor(now.getTime() / 1000))
  tsUnit.value = 'seconds'
  dateInput.value = toDatetimeLocal(now)

  timer = setInterval(() => {
    currentTimestamp.value = Math.floor(Date.now() / 1000)
  }, 1000)
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
})
</script>

<style scoped>
.ts-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-top: 20px;
}
.ts-current {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  margin-bottom: 20px;
}
.ts-current-value {
  font-family: var(--font-mono);
  font-size: 24px;
  font-weight: 600;
}
.ts-current-label {
  font-size: 12px;
  color: var(--text-tertiary);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}
.ts-card {
  padding: 18px;
}
.ts-card h3 {
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 12px;
}
.ts-result {
  margin-top: 14px;
}
.ts-hint {
  margin-top: 14px;
  font-size: 13px;
  color: var(--text-tertiary);
}
.result-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 0;
  border-bottom: 1px solid var(--border);
  font-size: 13px;
}
.result-row:last-child {
  border-bottom: none;
}
.result-label {
  color: var(--text-secondary);
}
.result-value {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-family: var(--font-mono);
}
@media (max-width: 860px) {
  .ts-grid {
    grid-template-columns: 1fr;
  }
}
</style>
