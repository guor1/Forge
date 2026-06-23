import type { ToolDefinition } from '@/types/tool'

const tool: ToolDefinition = {
  id: 'qrcode',
  name: '二维码工具',
  description: '生成和解析二维码',
  category: 'generate',
  icon: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3M21 21v.01M21 14v.01M14 21v.01',
  component: () => import('./QrcodeTool.vue'),
  keywords: ['qrcode', '二维码', '生成', '扫描', '解析', 'QR'],
}

export default tool
