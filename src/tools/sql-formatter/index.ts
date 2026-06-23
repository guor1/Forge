import type { ToolDefinition } from '@/types/tool'

const tool: ToolDefinition = {
  id: 'sql',
  name: 'SQL 格式化',
  description: '美化、压缩 SQL 语句',
  category: 'format',
  icon: 'M4 5a8 3 0 0 1 16 0M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3',
  component: () => import('./SqlTool.vue'),
  keywords: ['sql', '格式化', '美化', '压缩', 'format', 'query', '查询'],
}

export default tool
