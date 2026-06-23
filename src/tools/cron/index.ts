import type { ToolDefinition } from '@/types/tool'

const tool: ToolDefinition = {
  id: 'cron',
  name: 'Cron 表达式',
  description: '可视化生成和解析 Cron 表达式，查看下次执行时间',
  category: 'convert',
  icon: 'M12 8v4l3 3m6-3a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM3 12h1M20 12h1M12 3v1M12 20v1',
  component: () => import('./CronTool.vue'),
  keywords: ['cron', 'crontab', '定时', '表达式', '调度', 'schedule', 'timer'],
}

export default tool
