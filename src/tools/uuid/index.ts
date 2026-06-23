import type { ToolDefinition } from '@/types/tool'

const tool: ToolDefinition = {
  id: 'uuid',
  name: 'UUID 生成器',
  description: '批量生成 UUID，支持多版本与格式选项',
  category: 'generate',
  icon: 'M3 3h18v18H3zM8.5 8.5h.01M15.5 8.5h.01M8.5 15.5h.01M15.5 15.5h.01',
  component: () => import('./UuidTool.vue'),
  keywords: ['uuid', 'guid', '生成', '随机', 'v4'],
}

export default tool
