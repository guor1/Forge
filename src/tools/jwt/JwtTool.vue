<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import CopyButton from '@/components/common/CopyButton.vue'

type Tab = 'parse' | 'generate'
const activeTab = ref<Tab>('parse')

// ============ 解析 ============
const SAMPLE =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.' +
  'eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkRldktpdCBVc2VyIiwiYWRtaW4iOnRydWUsImlhdCI6MTcxNjIzOTAyMiwiZXhwIjoxOTAwMDAwMDAwfQ.' +
  'SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c'

const input = ref<string>(SAMPLE)

function base64UrlDecode(str: string): string {
  let s = str.replace(/-/g, '+').replace(/_/g, '/')
  const padLen = s.length % 4
  if (padLen) s += '='.repeat(4 - padLen)
  const binary = atob(s)
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

interface DecodeResult {
  ok: boolean
  error?: string
  header?: Record<string, unknown>
  payload?: Record<string, unknown>
  signature?: string
}

const decoded = computed<DecodeResult>(() => {
  const token = input.value.trim()
  if (!token) return { ok: false, error: '请输入 JWT' }
  const parts = token.split('.')
  if (parts.length !== 3) {
    return { ok: false, error: 'JWT 格式不正确：应由 . 分隔为 3 段（header.payload.signature）' }
  }
  try {
    const header = JSON.parse(base64UrlDecode(parts[0])) as Record<string, unknown>
    const payload = JSON.parse(base64UrlDecode(parts[1])) as Record<string, unknown>
    return { ok: true, header, payload, signature: parts[2] }
  } catch (e) {
    return { ok: false, error: '解析失败：' + (e instanceof Error ? e.message : String(e)) }
  }
})

const headerJson = computed(() =>
  decoded.value.ok ? JSON.stringify(decoded.value.header, null, 2) : ''
)
const payloadJson = computed(() =>
  decoded.value.ok ? JSON.stringify(decoded.value.payload, null, 2) : ''
)

const TIME_CLAIMS: Record<string, string> = {
  exp: '过期时间',
  iat: '签发时间',
  nbf: '生效时间',
}

interface ClaimRow {
  key: string
  label: string
  unix: number
  date: string
}

const timeClaims = computed<ClaimRow[]>(() => {
  if (!decoded.value.ok || !decoded.value.payload) return []
  const rows: ClaimRow[] = []
  for (const [key, label] of Object.entries(TIME_CLAIMS)) {
    const v = decoded.value.payload[key]
    if (typeof v === 'number') {
      rows.push({ key, label, unix: v, date: formatDate(v * 1000) })
    }
  }
  return rows
})

const WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
const pad = (n: number) => String(n).padStart(2, '0')
function formatDate(ms: number): string {
  const d = new Date(ms)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${
    WEEKDAYS[d.getDay()]
  } ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

type Status = 'valid' | 'expired' | 'notyet' | 'none'
const status = computed<Status>(() => {
  if (!decoded.value.ok || !decoded.value.payload) return 'none'
  const now = Date.now() / 1000
  const exp = decoded.value.payload.exp
  const nbf = decoded.value.payload.nbf
  if (typeof exp === 'number' && now > exp) return 'expired'
  if (typeof nbf === 'number' && now < nbf) return 'notyet'
  if (typeof exp === 'number' || typeof nbf === 'number') return 'valid'
  return 'none'
})

const statusText = computed(() => {
  switch (status.value) {
    case 'valid': return '✓ 在有效期内'
    case 'expired': return '✗ 已过期'
    case 'notyet': return '⚠ 尚未生效'
    default: return ''
  }
})

const algorithm = computed(() => {
  const alg = decoded.value.header?.alg
  return typeof alg === 'string' ? alg : '—'
})

function clearAll() {
  input.value = ''
}

// ============ 密钥生成 ============
type KeyFormat = 'base64' | 'base64url' | 'hex' | 'alphanumeric'
type GenAlg = 'HS256' | 'HS384' | 'HS512' | 'custom'

const ALG_BYTES: Record<Exclude<GenAlg, 'custom'>, number> = {
  HS256: 32,
  HS384: 48,
  HS512: 64,
}

const genAlg = ref<GenAlg>('HS256')
const genBytes = ref<number>(32)
const genFormat = ref<KeyFormat>('base64')
const genResult = ref<string>('')

const effectiveBytes = computed(() =>
  genAlg.value === 'custom' ? genBytes.value : ALG_BYTES[genAlg.value]
)

const keyBits = computed(() => effectiveBytes.value * 8)

function encodeBytes(bytes: Uint8Array, fmt: KeyFormat): string {
  if (fmt === 'hex') {
    return Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('')
  }
  if (fmt === 'alphanumeric') {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
    return Array.from(bytes).map((b) => chars[b % chars.length]).join('')
  }
  let bin = ''
  bytes.forEach((b) => (bin += String.fromCharCode(b)))
  let b64 = btoa(bin)
  if (fmt === 'base64url') {
    b64 = b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
  }
  return b64
}

function generateKey() {
  const len = Math.max(8, Math.min(512, Math.floor(effectiveBytes.value) || 32))
  const bytes = new Uint8Array(len)
  crypto.getRandomValues(bytes)
  genResult.value = encodeBytes(bytes, genFormat.value)
}

onMounted(generateKey)
</script>

<template>
  <div>
    <div class="tool-header">
      <h1 class="tool-title">JWT 工具</h1>
      <p class="tool-desc">解析 JWT 的 Header / Payload，或生成 HMAC 签名密钥</p>
    </div>

    <div class="toolbar">
      <div class="segmented">
        <button :class="{ active: activeTab === 'parse' }" @click="activeTab = 'parse'">解析</button>
        <button :class="{ active: activeTab === 'generate' }" @click="activeTab = 'generate'">密钥生成</button>
      </div>

      <template v-if="activeTab === 'parse'">
        <button class="btn btn-ghost" @click="clearAll">清空</button>
        <div class="toolbar-spacer"></div>
        <span v-if="decoded.ok" class="alg-badge">alg: {{ algorithm }}</span>
        <span
          v-if="status !== 'none'"
          class="status-badge"
          :class="`status-${status}`"
        >{{ statusText }}</span>
      </template>
    </div>

    <!-- ===== 解析 ===== -->
    <div v-show="activeTab === 'parse'" class="jwt-grid">
      <div class="jwt-col">
        <div class="panel-label">JWT Token</div>
        <textarea
          v-model="input"
          class="jwt-input"
          spellcheck="false"
          placeholder="在此粘贴 JWT…"
        ></textarea>
        <div v-if="!decoded.ok && input.trim()" class="callout-error">{{ decoded.error }}</div>
      </div>

      <div class="jwt-col">
        <template v-if="decoded.ok">
          <div class="panel-label">
            Header
            <CopyButton :text="headerJson" />
          </div>
          <pre class="jwt-block">{{ headerJson }}</pre>

          <div class="panel-label" style="margin-top: 12px;">
            Payload
            <CopyButton :text="payloadJson" />
          </div>
          <pre class="jwt-block">{{ payloadJson }}</pre>

          <div v-if="timeClaims.length" class="claims">
            <div
              v-for="c in timeClaims"
              :key="c.key"
              class="claim-row"
              :class="{ 'claim-expired': c.key === 'exp' && status === 'expired' }"
            >
              <span class="claim-key">{{ c.key }}</span>
              <span class="claim-label">{{ c.label }}</span>
              <span class="claim-date">{{ c.date }}</span>
            </div>
          </div>
        </template>
        <div v-else class="empty-state">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <rect x="3" y="11" width="18" height="10" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
          <span>解析结果将显示在此处</span>
        </div>
      </div>
    </div>

    <!-- ===== 密钥生成 ===== -->
    <div v-show="activeTab === 'generate'" class="gen-wrap">
      <div class="card gen-config">
        <div class="gen-row">
          <label>算法 / 强度</label>
          <select v-model="genAlg" class="field-input">
            <option value="HS256">HS256（32 字节 / 256 位）</option>
            <option value="HS384">HS384（48 字节 / 384 位）</option>
            <option value="HS512">HS512（64 字节 / 512 位）</option>
            <option value="custom">自定义长度</option>
          </select>
        </div>
        <div v-if="genAlg === 'custom'" class="gen-row">
          <label>字节数 (8-512)</label>
          <input v-model.number="genBytes" type="number" min="8" max="512" class="field-input" />
        </div>
        <div class="gen-row">
          <label>输出格式</label>
          <div class="segmented">
            <button :class="{ active: genFormat === 'base64' }" @click="genFormat = 'base64'; generateKey()">Base64</button>
            <button :class="{ active: genFormat === 'base64url' }" @click="genFormat = 'base64url'; generateKey()">Base64URL</button>
            <button :class="{ active: genFormat === 'hex' }" @click="genFormat = 'hex'; generateKey()">Hex</button>
            <button :class="{ active: genFormat === 'alphanumeric' }" @click="genFormat = 'alphanumeric'; generateKey()">字母数字</button>
          </div>
        </div>
        <button class="btn btn-primary gen-btn" @click="generateKey">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 2v6h-6M3 12a9 9 0 0 1 15-6.7L21 8M3 22v-6h6M21 12a9 9 0 0 1-15 6.7L3 16"/></svg>
          生成密钥
        </button>
      </div>

      <div class="card gen-result-card">
        <div class="panel-label">
          密钥（{{ keyBits }} 位）
          <CopyButton :text="genResult" />
        </div>
        <div class="gen-result">{{ genResult }}</div>
        <p class="gen-note">使用 <code>crypto.getRandomValues</code> 在本地生成，不经过网络。请妥善保管密钥。</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.alg-badge {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--text-secondary);
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 4px 10px;
}
.status-badge {
  font-size: 12px;
  font-weight: 500;
  border-radius: var(--radius-sm);
  padding: 4px 10px;
}
.status-valid {
  color: var(--success);
  background: var(--success-subtle);
  border: 1px solid var(--success);
}
.status-expired {
  color: var(--error);
  background: var(--error-subtle);
  border: 1px solid var(--error);
}
.status-notyet {
  color: var(--warning);
  background: rgba(245, 166, 35, 0.12);
  border: 1px solid var(--warning);
}

.jwt-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  align-items: start;
}
.jwt-col {
  min-width: 0;
}
.jwt-input {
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
  word-break: break-all;
  transition: border-color var(--transition-fast);
}
.jwt-input:focus {
  border-color: var(--accent);
}
.jwt-block {
  background: var(--code-bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 14px 16px;
  font-family: var(--font-mono);
  font-size: 13px;
  line-height: 1.6;
  color: var(--text-primary);
  margin: 0;
  white-space: pre-wrap;
  word-break: break-word;
  overflow: auto;
}
.claims {
  margin-top: 12px;
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  overflow: hidden;
}
.claim-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 9px 14px;
  border-bottom: 1px solid var(--border);
  font-size: 13px;
}
.claim-row:last-child {
  border-bottom: none;
}
.claim-key {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--accent-text);
  min-width: 32px;
}
.claim-label {
  color: var(--text-secondary);
  min-width: 64px;
}
.claim-date {
  font-family: var(--font-mono);
  color: var(--text-primary);
  margin-left: auto;
}
.claim-expired .claim-date {
  color: var(--error);
}

/* 密钥生成 */
.gen-wrap {
  display: grid;
  grid-template-columns: 320px 1fr;
  gap: 16px;
  align-items: start;
}
.gen-config {
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.gen-row {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.gen-row > label {
  font-size: 12px;
  font-weight: 500;
  color: var(--text-secondary);
}
.gen-btn {
  justify-content: center;
  margin-top: 4px;
}
.gen-result-card {
  padding: 16px;
}
.gen-result {
  margin-top: 8px;
  background: var(--code-bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 16px;
  font-family: var(--font-mono);
  font-size: 14px;
  line-height: 1.7;
  color: var(--accent-text);
  word-break: break-all;
  min-height: 80px;
}
.gen-note {
  margin-top: 10px;
  font-size: 12px;
  color: var(--text-tertiary);
}
.gen-note code {
  font-family: var(--font-mono);
  background: var(--bg-elevated);
  padding: 1px 5px;
  border-radius: 4px;
}

@media (max-width: 860px) {
  .jwt-grid,
  .gen-wrap {
    grid-template-columns: 1fr;
  }
}
</style>
