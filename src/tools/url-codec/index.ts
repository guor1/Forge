import type { ToolDefinition } from '@/types/tool'

const tool: ToolDefinition = {
  id: 'url',
  name: 'URL 编解码',
  description: 'URL 编码与解码（encodeURIComponent）',
  category: 'encode',
  icon: 'M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1',
  component: () => import('./UrlTool.vue'),
  keywords: ['url', '编码', '解码', 'encode', 'decode', 'uri', '转义'],
}

export default tool
