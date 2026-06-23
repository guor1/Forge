<template>
  <div>
    <div class="tool-header">
      <h1 class="tool-title">Base64 编解码</h1>
      <p class="tool-desc">编码或解码 Base64 字符串，支持 UTF-8 文本。</p>
    </div>

  <div class="toolbar">
    <div class="segmented">
      <button :class="{ active: mode === 'encode' }" @click="setMode('encode')">编码 Encode</button>
      <button :class="{ active: mode === 'decode' }" @click="setMode('decode')">解码 Decode</button>
    </div>
    <div class="toolbar-spacer" />
    <button class="btn btn-ghost" @click="clear">清空</button>
  </div>

  <InputOutput
    v-model="input"
    :output="output"
    :input-placeholder="mode === 'encode' ? '请输入要编码的文本…' : '请输入要解码的 Base64…'"
  />
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onBeforeUnmount } from 'vue'
import InputOutput from '@/components/common/InputOutput.vue'

type Mode = 'encode' | 'decode'

const mode = ref<Mode>('encode')
const input = ref('')
const output = ref('')
const outputValid = ref(true)

function encode(text: string): string {
  const bytes = new TextEncoder().encode(text)
  let binary = ''
  for (const byte of bytes) {
    binary += String.fromCharCode(byte)
  }
  return btoa(binary)
}

function decode(text: string): string {
  const binary = atob(text.trim())
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return new TextDecoder().decode(bytes)
}

function convert() {
  const value = input.value
  if (!value) {
    output.value = ''
    outputValid.value = true
    return
  }
  try {
    output.value = mode.value === 'encode' ? encode(value) : decode(value)
    outputValid.value = true
  } catch {
    output.value = mode.value === 'decode' ? '解码失败：输入不是有效的 Base64 字符串。' : '编码失败。'
    outputValid.value = false
  }
}

let timer: ReturnType<typeof setTimeout> | undefined
function scheduleConvert() {
  if (timer) clearTimeout(timer)
  timer = setTimeout(convert, 150)
}

watch(input, scheduleConvert)

function setMode(next: Mode) {
  if (mode.value === next) return
  mode.value = next
  // 切换模式时交换输入输出：上一次的有效输出作为新的输入
  if (output.value && outputValid.value) {
    input.value = output.value
  }
  convert()
}

function clear() {
  input.value = ''
  output.value = ''
}

onBeforeUnmount(() => {
  if (timer) clearTimeout(timer)
})
</script>
