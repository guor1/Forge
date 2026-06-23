<template>
  <div>
    <div class="tool-header">
      <h1 class="tool-title">MD5 / SHA 哈希</h1>
      <p class="tool-desc">计算字符串的 MD5、SHA-1、SHA-256 哈希值</p>
    </div>

    <textarea
      class="field-textarea"
      v-model="input"
      placeholder="输入要计算哈希的文本…"
      rows="5"
    />

    <div v-if="input" class="hash-results">
      <div class="hash-row">
        <span class="hash-label">MD5</span>
        <code class="hash-value">{{ hashes.md5 }}</code>
        <CopyButton :text="hashes.md5" />
      </div>
      <div class="hash-row">
        <span class="hash-label">SHA-1</span>
        <code class="hash-value">{{ hashes.sha1 }}</code>
        <CopyButton :text="hashes.sha1" />
      </div>
      <div class="hash-row">
        <span class="hash-label">SHA-256</span>
        <code class="hash-value">{{ hashes.sha256 }}</code>
        <CopyButton :text="hashes.sha256" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onBeforeUnmount } from 'vue'
import { md5 } from 'js-md5'
import { sha256 } from 'js-sha256'
import CopyButton from '@/components/common/CopyButton.vue'

const input = ref('')

const hashes = ref({
  md5: '',
  sha1: '',
  sha256: '',
})

async function computeSha1(text: string): Promise<string> {
  const data = new TextEncoder().encode(text)
  const buffer = await crypto.subtle.digest('SHA-1', data)
  return Array.from(new Uint8Array(buffer))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('')
}

async function compute(text: string) {
  if (!text) {
    hashes.value = { md5: '', sha1: '', sha256: '' }
    return
  }
  hashes.value = {
    md5: md5(text),
    sha1: await computeSha1(text),
    sha256: sha256(text),
  }
}

let debounceTimer: ReturnType<typeof setTimeout> | null = null

watch(
  input,
  (text) => {
    if (debounceTimer) clearTimeout(debounceTimer)
    debounceTimer = setTimeout(() => {
      void compute(text)
    }, 200)
  },
  { immediate: true },
)

onBeforeUnmount(() => {
  if (debounceTimer) clearTimeout(debounceTimer)
})
</script>

<style scoped>
.hash-results {
  margin-top: 16px;
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  overflow: hidden;
}

.hash-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--border);
}

.hash-row:last-child {
  border-bottom: none;
}

.hash-label {
  flex-shrink: 0;
  width: 72px;
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary);
}

.hash-value {
  flex: 1;
  min-width: 0;
  font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace);
  font-size: 13px;
  color: var(--text-primary);
  word-break: break-all;
  user-select: all;
}
</style>
