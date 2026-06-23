import type { Component } from 'vue'

export type ToolCategory = 'encode' | 'generate' | 'format' | 'editor' | 'convert' | 'text'

export interface ToolDefinition {
  id: string
  name: string
  description: string
  category: ToolCategory
  icon: string
  component: () => Promise<Component>
  keywords: string[]
}

export const categoryLabels: Record<ToolCategory, string> = {
  encode: '编码转换',
  generate: '生成器',
  format: '格式化',
  editor: '编辑器',
  convert: '转换器',
  text: '文本处理',
}

export const categoryIcons: Record<ToolCategory, string> = {
  encode: 'M7 8l-4 4 4 4M17 8l4 4-4 4M14 4l-4 16',
  generate: 'M13 2L3 14h9l-1 8 10-12h-9l1-8',
  format: 'M5 8h14M5 12h14M5 16h10',
  editor: 'M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z',
  convert: 'M21 2v6h-6M3 12a9 9 0 0 1 15-6.7L21 8M3 22v-6h6M21 12a9 9 0 0 1-15 6.7L3 16',
  text: 'M21 21l-4.3-4.3M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z',
}
