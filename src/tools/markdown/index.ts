import type { ToolDefinition } from '@/types/tool'

const tool: ToolDefinition = {
  id: 'markdown',
  name: 'Markdown 编辑器',
  description: '实时预览的 Markdown 编辑器',
  category: 'editor',
  icon: 'M3 5h18v14H3zM7 15V9l3 3 3-3v6',
  component: () => import('./MarkdownTool.vue'),
  keywords: ['markdown', 'md', '编辑器', '预览', 'editor'],
}

export default tool
