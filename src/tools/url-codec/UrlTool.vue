<template>
  <div>
    <div class="tool-header">
      <h1 class="tool-title">URL 编解码</h1>
      <p class="tool-desc">对 URL 进行编码或解码，支持 encodeURIComponent 与 encodeURI 两种模式。</p>
    </div>

    <div class="toolbar">
      <div class="segmented">
        <button :class="{ active: mode === 'encode' }" @click="setMode('encode')">编码 Encode</button>
        <button :class="{ active: mode === 'decode' }" @click="setMode('decode')">解码 Decode</button>
      </div>
      <label class="checkbox-row">
        <input type="checkbox" v-model="useEncodeURI" />
        <span>整个 URL 编码 (encodeURI)</span>
      </label>
      <div class="toolbar-spacer" />
      <button class="btn btn-ghost" @click="clear">清空</button>
    </div>

    <InputOutput
      v-model="input"
      :output="output"
      :input-placeholder="mode === 'encode' ? '请输入要编码的文本或 URL…' : '请输入要解码的 URL…'"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onBeforeUnmount } from 'vue'
import InputOutput from '@/components/common/InputOutput.vue'

type Mode = 'encode' | 'decode'

const mode = ref<Mode>('encode')
const useEncodeURI = ref(false)
const input = ref('')
const output = ref('')

function convert() {
  const value = input.value
  if (!value) {
    output.value = ''
    return
  }
  try {
    if (mode.value === 'encode') {
      output.value = useEncodeURI.value ? encodeURI(value) : encodeURIComponent(value)
    } else {
      output.value = useEncodeURI.value ? decodeURI(value) : decodeURIComponent(value)
    }
  } catch {
    output.value = mode.value === 'decode' ? '解码失败：输入不是有效的编码字符串。' : '编码失败。'
  }
}

let timer: ReturnType<typeof setTimeout> | undefined
function scheduleConvert() {
  if (timer) clearTimeout(timer)
  timer = setTimeout(convert, 150)
}

watch(input, scheduleConvert)
watch(useEncodeURI, () => convert())

function setMode(next: Mode) {
  if (mode.value === next) return
  mode.value = next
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
