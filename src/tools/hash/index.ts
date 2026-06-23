import type { ToolDefinition } from '@/types/tool'

const tool: ToolDefinition = {
  id: 'hash',
  name: 'MD5 / SHA 哈希',
  description: '计算字符串的 MD5、SHA-1、SHA-256 哈希值',
  category: 'encode',
  icon: 'M4 9h16M4 15h16M10 3 8 21M16 3l-2 18',
  component: () => import('./HashTool.vue'),
  keywords: ['md5', 'sha', 'sha256', 'sha1', '哈希', 'hash', '摘要'],
}

export default tool
