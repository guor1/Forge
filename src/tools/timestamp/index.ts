import type { ToolDefinition } from '@/types/tool'

const tool: ToolDefinition = {
  id: 'timestamp',
  name: '时间戳转换',
  description: 'Unix 时间戳与日期互转，支持秒/毫秒',
  category: 'convert',
  icon: 'M12 12l3 2m-3-7v5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z',
  component: () => import('./TimestampTool.vue'),
  keywords: ['timestamp', '时间戳', '日期', 'unix', 'date', '转换'],
}

export default tool
