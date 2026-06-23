import type { ToolDefinition } from '@/types/tool'

const tool: ToolDefinition = {
  id: 'regex',
  name: '正则测试器',
  description: '实时测试正则表达式，高亮匹配结果',
  category: 'text',
  icon: 'M17 3v10M12.5 6l9 4M21.5 6l-9 4M4 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  component: () => import('./RegexTool.vue'),
  keywords: ['regex', '正则', '匹配', 'regular', 'expression', '测试'],
}

export default tool
