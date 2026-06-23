<script setup lang="ts">
import { computed } from 'vue'

defineOptions({ name: 'JsonNode' })

const props = defineProps<{
  value: unknown
  path: string
  indent: number
  indentSize: number
  collapsed: Set<string>
  keyName?: string
  isLast?: boolean
}>()

const emit = defineEmits<{ toggle: [path: string] }>()

const isArray = computed(() => Array.isArray(props.value))
const isObject = computed(
  () => props.value !== null && typeof props.value === 'object' && !Array.isArray(props.value)
)
const isCollapsible = computed(() => isArray.value || isObject.value)
const isOpen = computed(() => !props.collapsed.has(props.path))

const keys = computed<string[]>(() =>
  isObject.value ? Object.keys(props.value as Record<string, unknown>) : []
)
const arr = computed<unknown[]>(() => (isArray.value ? (props.value as unknown[]) : []))
const count = computed(() => (isArray.value ? arr.value.length : keys.value.length))

const openBracket = computed(() => (isArray.value ? '[' : '{'))
const closeBracket = computed(() => (isArray.value ? ']' : '}'))
const summary = computed(() => (isArray.value ? `${count.value} 项` : `${count.value} 个键`))

const padStyle = computed(() => ({ paddingLeft: props.indent * props.indentSize + 'ch' }))
const comma = computed(() => (props.isLast ? '' : ','))

function toggle() {
  emit('toggle', props.path)
}
function relay(p: string) {
  emit('toggle', p)
}
</script>

<template>
  <!-- Collapsible: object or array -->
  <template v-if="isCollapsible">
    <!-- collapsed -->
    <div v-if="!isOpen" class="jn-row" :style="padStyle">
      <span class="jn-toggle" @click="toggle">▶</span>
      <span v-if="keyName !== undefined" class="jn-key">"{{ keyName }}"</span>
      <span v-if="keyName !== undefined" class="jn-punct">:&nbsp;</span>
      <span class="jn-punct">{{ openBracket }}</span>
      <span class="jn-ellipsis" @click="toggle">{{ summary }}</span>
      <span class="jn-punct">{{ closeBracket }}{{ comma }}</span>
    </div>

    <!-- expanded -->
    <template v-else>
      <div class="jn-row" :style="padStyle">
        <span class="jn-toggle" @click="toggle">▼</span>
        <span v-if="keyName !== undefined" class="jn-key">"{{ keyName }}"</span>
        <span v-if="keyName !== undefined" class="jn-punct">:&nbsp;</span>
        <span class="jn-punct">{{ openBracket }}</span>
      </div>

      <template v-if="isArray">
        <JsonNode
          v-for="(item, i) in arr"
          :key="i"
          :value="item"
          :path="`${path}[${i}]`"
          :indent="indent + 1"
          :indent-size="indentSize"
          :collapsed="collapsed"
          :is-last="i === arr.length - 1"
          @toggle="relay"
        />
      </template>
      <template v-else>
        <JsonNode
          v-for="(k, i) in keys"
          :key="k"
          :value="(value as Record<string, unknown>)[k]"
          :path="`${path}.${k}`"
          :indent="indent + 1"
          :indent-size="indentSize"
          :collapsed="collapsed"
          :key-name="k"
          :is-last="i === keys.length - 1"
          @toggle="relay"
        />
      </template>

      <div class="jn-row" :style="padStyle">
        <span class="jn-toggle-placeholder"></span>
        <span class="jn-punct">{{ closeBracket }}{{ comma }}</span>
      </div>
    </template>
  </template>

  <!-- Primitive leaf -->
  <div v-else class="jn-row" :style="padStyle">
    <span class="jn-toggle-placeholder"></span>
    <span v-if="keyName !== undefined" class="jn-key">"{{ keyName }}"</span>
    <span v-if="keyName !== undefined" class="jn-punct">:&nbsp;</span>
    <span v-if="typeof value === 'string'" class="jn-string">"{{ value }}"</span>
    <span v-else-if="typeof value === 'number'" class="jn-number">{{ value }}</span>
    <span v-else-if="typeof value === 'boolean'" class="jn-keyword">{{ value }}</span>
    <span v-else-if="value === null" class="jn-null">null</span>
    <span class="jn-punct">{{ comma }}</span>
  </div>
</template>

<style scoped>
.jn-row {
  white-space: pre;
  line-height: 1.6;
}
.jn-row:hover {
  background: var(--bg-hover);
}
.jn-toggle {
  display: inline-block;
  width: 14px;
  margin-right: 2px;
  cursor: pointer;
  color: var(--text-tertiary);
  user-select: none;
  font-size: 9px;
  text-align: center;
}
.jn-toggle:hover {
  color: var(--accent-text);
}
.jn-toggle-placeholder {
  display: inline-block;
  width: 14px;
  margin-right: 2px;
}
.jn-key {
  color: #4ec9b0;
}
.jn-string {
  color: #ce9178;
  white-space: pre-wrap;
  word-break: break-word;
}
.jn-number {
  color: #b5cea8;
}
.jn-keyword {
  color: #569cd6;
}
.jn-null {
  color: #c586c0;
}
.jn-punct {
  color: var(--text-secondary);
}
.jn-ellipsis {
  color: var(--text-tertiary);
  cursor: pointer;
  font-style: italic;
  font-size: 12px;
  padding: 0 6px;
}
.jn-ellipsis:hover {
  color: var(--accent-text);
}
</style>
