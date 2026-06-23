import type { ToolDefinition } from '@/types/tool'

const tool: ToolDefinition = {
  id: 'json',
  name: 'JSON 格式化',
  description: '美化、压缩、校验 JSON',
  category: 'format',
  icon: 'M5 8h14M5 12h14M5 16h10',
  component: () => import('./JsonTool.vue'),
  keywords: ['json', '格式化', '美化', '压缩', 'format', 'beautify'],
}

export default tool
