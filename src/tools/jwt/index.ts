import type { ToolDefinition } from '@/types/tool'

const tool: ToolDefinition = {
  id: 'jwt',
  name: 'JWT 工具',
  description: '解析 JWT 的 Header / Payload，或生成 HMAC 签名密钥',
  category: 'encode',
  icon: 'M3 11h18v10H3zM7 11V7a5 5 0 0 1 10 0v4',
  component: () => import('./JwtTool.vue'),
  keywords: ['jwt', 'token', '解析', 'json web token', 'decode', '令牌', '密钥', 'secret', 'key', '生成'],
}

export default tool
