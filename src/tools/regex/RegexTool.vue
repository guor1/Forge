<script setup lang="ts">
import { ref, reactive, computed } from 'vue'

interface MatchGroup {
  index: number
  value: string
  start: number
}

const pattern = ref('\\b\\w+@\\w+\\.\\w+\\b')
const testString = ref(
  'Contact us at support@example.com or sales@company.org.\n' +
    'Invalid: foo@bar and plain text.\n' +
    'Reach jane.doe@mail.co.uk? Actually john@test.io works too.'
)

const flags = reactive({
  g: true,
  i: false,
  m: false,
  s: false,
})

const error = ref('')
const matches = ref<MatchGroup[]>([])

let debounceTimer: ReturnType<typeof setTimeout> | null = null

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function buildFlags(): string {
  let f = ''
  if (flags.g) f += 'g'
  if (flags.i) f += 'i'
  if (flags.m) f += 'm'
  if (flags.s) f += 's'
  return f
}

const highlightedHtml = ref('')

function compute() {
  error.value = ''
  matches.value = []

  const src = testString.value
  const pat = pattern.value

  if (!pat) {
    highlightedHtml.value = escapeHtml(src)
    return
  }

  let regex: RegExp
  try {
    regex = new RegExp(pat, buildFlags())
  } catch (e) {
    error.value = e instanceof Error ? e.message : '无效的正则表达式'
    highlightedHtml.value = escapeHtml(src)
    return
  }

  const collected: { start: number; end: number; value: string }[] = []

  if (flags.g) {
    let m: RegExpExecArray | null
    let guard = 0
    while ((m = regex.exec(src)) !== null) {
      collected.push({ start: m.index, end: m.index + m[0].length, value: m[0] })
      if (m.index === regex.lastIndex) {
        regex.lastIndex++
      }
      if (++guard > 100000) break
    }
  } else {
    const m = regex.exec(src)
    if (m !== null) {
      collected.push({ start: m.index, end: m.index + m[0].length, value: m[0] })
    }
  }

  matches.value = collected.map((c, i) => ({
    index: i,
    value: c.value,
    start: c.start,
  }))

  // Build highlighted HTML, alternating colors for adjacent matches
  let html = ''
  let cursor = 0
  collected.forEach((c, i) => {
    html += escapeHtml(src.slice(cursor, c.start))
    const cls = i % 2 === 0 ? 'match' : 'match-alt'
    html += `<mark class="${cls}">${escapeHtml(c.value)}</mark>`
    cursor = c.end
  })
  html += escapeHtml(src.slice(cursor))
  highlightedHtml.value = html
}

function scheduleCompute() {
  if (debounceTimer) clearTimeout(debounceTimer)
  debounceTimer = setTimeout(compute, 100)
}

const matchCount = computed(() => matches.value.length)

// Initial run
compute()
</script>

<template>
  <div>
    <div class="tool-header">
      <h1 class="tool-title">正则测试器</h1>
      <p class="tool-desc">实时测试正则表达式，高亮匹配结果</p>
    </div>

    <div class="toolbar">
      <div class="regex-input-row">
        <span class="regex-slash">/</span>
        <input
          v-model="pattern"
          class="regex-pattern"
          type="text"
          spellcheck="false"
          autocomplete="off"
          placeholder="输入正则表达式"
          @input="scheduleCompute"
        />
        <span class="regex-slash">/</span>
        <div class="regex-flags">
          <label><input v-model="flags.g" type="checkbox" @change="compute" />g</label>
          <label><input v-model="flags.i" type="checkbox" @change="compute" />i</label>
          <label><input v-model="flags.m" type="checkbox" @change="compute" />m</label>
          <label><input v-model="flags.s" type="checkbox" @change="compute" />s</label>
        </div>
      </div>
    </div>

    <div v-if="error" class="regex-error">{{ error }}</div>

    <textarea
      v-model="testString"
      class="test-area"
      spellcheck="false"
      placeholder="输入要测试的文本"
      @input="scheduleCompute"
    ></textarea>

    <div class="stat-bar">
      <span>匹配数量：{{ matchCount }}</span>
    </div>

    <div class="result-highlight" v-html="highlightedHtml"></div>

    <div v-if="matches.length" class="match-list">
      <div v-for="m in matches" :key="m.index" class="match-item">
        <span class="match-index">#{{ m.index }}</span>
        <span class="match-value">{{ m.value }}</span>
        <span class="match-index">@{{ m.start }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.regex-input-row {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-bottom: 16px;
  background: var(--code-bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 8px 12px;
  transition: border-color var(--transition-fast);
}
.regex-input-row:focus-within {
  border-color: var(--accent);
}
.regex-slash {
  color: var(--text-tertiary);
  font-family: var(--font-mono);
  font-size: 15px;
}
.regex-pattern {
  flex: 1;
  background: none;
  border: none;
  outline: none;
  font-family: var(--font-mono);
  font-size: 14px;
  color: var(--text-primary);
}
.regex-pattern::placeholder {
  color: var(--text-tertiary);
}
.regex-flags {
  display: flex;
  gap: 8px;
  margin-left: 8px;
}
.regex-flags label {
  display: flex;
  align-items: center;
  gap: 3px;
  font-size: 12px;
  font-family: var(--font-mono);
  color: var(--text-secondary);
  cursor: pointer;
}
.regex-flags input {
  accent-color: var(--accent);
}
.test-area {
  width: 100%;
  min-height: 180px;
  background: var(--code-bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 14px 16px;
  font-family: var(--font-mono);
  font-size: 13px;
  line-height: 1.7;
  color: var(--text-primary);
  resize: vertical;
  outline: none;
  transition: border-color var(--transition-fast);
}
.test-area:focus {
  border-color: var(--accent);
}
.test-area::placeholder {
  color: var(--text-tertiary);
}
.result-highlight {
  margin-top: 16px;
  background: var(--code-bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 14px 16px;
  font-family: var(--font-mono);
  font-size: 13px;
  line-height: 1.7;
  white-space: pre-wrap;
  word-break: break-all;
}
.result-highlight :deep(.match) {
  background: rgba(110, 86, 207, 0.3);
  border-radius: 2px;
  padding: 1px 0;
}
.result-highlight :deep(.match-alt) {
  background: rgba(48, 164, 108, 0.3);
  border-radius: 2px;
  padding: 1px 0;
}
.match-list {
  margin-top: 12px;
}
.match-item {
  display: flex;
  align-items: baseline;
  gap: 12px;
  padding: 6px 0;
  border-bottom: 1px solid var(--border);
  font-size: 13px;
}
.match-item:last-child {
  border-bottom: none;
}
.match-index {
  color: var(--text-tertiary);
  font-size: 11px;
  min-width: 40px;
}
.match-value {
  font-family: var(--font-mono);
  color: var(--accent-text);
}
.regex-error {
  margin-top: 8px;
  padding: 8px 12px;
  background: var(--error-subtle);
  border-radius: var(--radius-sm);
  color: var(--error);
  font-size: 13px;
  font-family: var(--font-mono);
}
</style>
