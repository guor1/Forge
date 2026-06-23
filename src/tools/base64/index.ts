import type { ToolDefinition } from '@/types/tool'

const tool: ToolDefinition = {
  id: 'base64',
  name: 'Base64 编解码',
  description: '编码或解码 Base64 字符串',
  category: 'encode',
  icon: 'M7 8l-4 4 4 4M17 8l4 4-4 4M14 4l-4 16',
  component: () => import('./Base64Tool.vue'),
  keywords: ['base64', '编码', '解码', 'encode', 'decode'],
}

export default tool
