<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { format } from 'sql-formatter'
import CopyButton from '@/components/common/CopyButton.vue'

type Dialect = 'sql' | 'mysql' | 'postgresql' | 'sqlite'
type IndentMode = '2' | '4' | 'tab'

const EXAMPLE_SQL = `select u.id, u.name, u.email, count(o.id) as order_count, sum(o.amount) as total from users u left join orders o on o.user_id = u.id where u.status = 'active' and o.created_at >= '2024-01-01' group by u.id, u.name, u.email order by total desc limit 100;`

const input = ref('')
const output = ref('')
const dialect = ref<Dialect>('sql')
const indentMode = ref<IndentMode>('2')

const SQL_KEYWORDS = [
  'SELECT', 'FROM', 'WHERE', 'JOIN', 'LEFT', 'RIGHT', 'INNER', 'OUTER', 'ON',
  'GROUP', 'ORDER', 'BY', 'HAVING', 'LIMIT', 'OFFSET', 'INSERT', 'INTO',
  'VALUES', 'UPDATE', 'SET', 'DELETE', 'CREATE', 'TABLE', 'ALTER', 'DROP',
  'AND', 'OR', 'NOT', 'IN', 'AS', 'DISTINCT', 'UNION', 'COUNT', 'SUM', 'AVG',
  'MIN', 'MAX', 'BETWEEN', 'LIKE', 'IS', 'NULL', 'EXISTS', 'CASE', 'WHEN',
  'THEN', 'ELSE', 'END', 'ASC', 'DESC',
]

const KEYWORD_SET = new Set(SQL_KEYWORDS)

const tabWidth = computed(() => (indentMode.value === '4' ? 4 : 2))
const useTabs = computed(() => indentMode.value === 'tab')

const lineCount = computed(() => {
  if (!output.value) return 0
  return output.value.split('\n').length
})

const charCount = computed(() => output.value.length)

const keywordCount = computed(() => {
  if (!output.value) return 0
  const upper = output.value.toUpperCase()
  let count = 0
  for (const kw of SQL_KEYWORDS) {
    const re = new RegExp(`\\b${kw}\\b`, 'g')
    const matches = upper.match(re)
    if (matches) count += matches.length
  }
  return count
})

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

// 单次扫描分词高亮
function highlightSql(sql: string): string {
  const re =
    /(\/\*[\s\S]*?\*\/|--[^\n]*)|('(?:[^']|'')*')|(`[^`]*`)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)/g
  let result = ''
  let last = 0
  let m: RegExpExecArray | null
  while ((m = re.exec(sql)) !== null) {
    if (m.index > last) result += escapeHtml(sql.slice(last, m.index))
    last = re.lastIndex
    const [full, comment, str, ident, num, word] = m
    if (comment !== undefined) {
      result += `<span class="tok-comment">${escapeHtml(full)}</span>`
    } else if (str !== undefined) {
      result += `<span class="tok-string">${escapeHtml(full)}</span>`
    } else if (ident !== undefined) {
      result += `<span class="tok-ident">${escapeHtml(full)}</span>`
    } else if (num !== undefined) {
      result += `<span class="tok-number">${full}</span>`
    } else if (word !== undefined) {
      if (KEYWORD_SET.has(word.toUpperCase())) {
        result += `<span class="tok-keyword">${escapeHtml(word)}</span>`
      } else {
        result += escapeHtml(full)
      }
    }
  }
  if (last < sql.length) result += escapeHtml(sql.slice(last))
  return result
}

const highlighted = computed(() => (output.value ? highlightSql(output.value) : ''))

function handleFormat() {
  if (!input.value.trim()) {
    output.value = ''
    return
  }
  try {
    output.value = format(input.value, {
      language: dialect.value,
      tabWidth: tabWidth.value,
      useTabs: useTabs.value,
      keywordCase: 'upper',
    })
  } catch (e) {
    output.value = `格式化失败：${e instanceof Error ? e.message : String(e)}`
  }
}

function handleCompress() {
  if (!input.value.trim()) {
    output.value = ''
    return
  }
  output.value = input.value.replace(/\s+/g, ' ').trim()
}

function handleClear() {
  input.value = ''
  output.value = ''
}

onMounted(() => {
  input.value = EXAMPLE_SQL
  handleFormat()
})
</script>

<template>
  <div>
    <div class="tool-header">
      <h1 class="tool-title">SQL 格式化</h1>
      <p class="tool-desc">美化、压缩 SQL 语句，关键词语法高亮</p>
    </div>

    <div class="toolbar">
      <button class="btn btn-primary" @click="handleFormat">格式化</button>
      <button class="btn" @click="handleCompress">压缩</button>
      <button class="btn btn-ghost" @click="handleClear">清空</button>

      <select v-model="dialect" class="dialect-select" aria-label="SQL 方言">
        <option value="sql">SQL</option>
        <option value="mysql">MySQL</option>
        <option value="postgresql">PostgreSQL</option>
        <option value="sqlite">SQLite</option>
      </select>

      <div class="segmented">
        <button :class="{ active: indentMode === '2' }" @click="indentMode = '2'">2 空格</button>
        <button :class="{ active: indentMode === '4' }" @click="indentMode = '4'">4 空格</button>
        <button :class="{ active: indentMode === 'tab' }" @click="indentMode = 'tab'">Tab</button>
      </div>

      <div class="toolbar-spacer"></div>

      <CopyButton :text="output" />
    </div>

    <div class="sql-grid">
      <textarea
        v-model="input"
        class="sql-area"
        placeholder="在此输入 SQL 语句..."
        spellcheck="false"
      ></textarea>

      <div class="sql-output">
        <pre v-if="highlighted" v-html="highlighted"></pre>
        <pre v-else class="sql-empty">格式化结果将显示在此处</pre>
      </div>
    </div>

    <div class="stat-bar">
      <span>行数：{{ lineCount }}</span>
      <span>字符数：{{ charCount }}</span>
      <span>关键字：{{ keywordCount }}</span>
    </div>
  </div>
</template>

<style scoped>
.sql-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  align-items: start;
}
.sql-area {
  width: 100%;
  min-height: 360px;
  background: var(--code-bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 14px 16px;
  font-family: var(--font-mono);
  font-size: 13px;
  line-height: 1.6;
  color: var(--text-primary);
  resize: vertical;
  outline: none;
  transition: border-color var(--transition-fast);
}
.sql-area:focus {
  border-color: var(--accent);
}
.sql-area::placeholder {
  color: var(--text-tertiary);
}
.sql-output {
  background: var(--code-bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 14px 16px;
  font-family: var(--font-mono);
  font-size: 13px;
  line-height: 1.6;
  overflow: auto;
  min-height: 360px;
  color: var(--text-primary);
}
.sql-output pre {
  white-space: pre-wrap;
  margin: 0;
}
.sql-empty {
  color: var(--text-tertiary);
}
.dialect-select {
  padding: 6px 10px;
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  color: var(--text-primary);
  font-size: 13px;
  outline: none;
}
.dialect-select:focus {
  border-color: var(--accent);
}

/* 语法高亮 */
:deep(.tok-keyword) {
  color: #569cd6;
  font-weight: 600;
}
:deep(.tok-string) {
  color: #ce9178;
}
:deep(.tok-number) {
  color: #b5cea8;
}
:deep(.tok-comment) {
  color: #6a9955;
  font-style: italic;
}
:deep(.tok-ident) {
  color: #9cdcfe;
}

@media (max-width: 860px) {
  .sql-grid {
    grid-template-columns: 1fr;
  }
}
</style>
