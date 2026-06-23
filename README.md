# ⚒️ Forge — 开发者工具箱

一款集成多种开发小工具的 Chrome 浏览器扩展，以独立标签页呈现，Linear 风格 UI。

## ✨ 功能

| 分类 | 工具 | 说明 |
|------|------|------|
| 编码转换 | Base64 编解码 | UTF-8 安全的 Base64 编码/解码，模式切换自动交换输入输出 |
| 编码转换 | MD5 / SHA 哈希 | 实时计算 MD5、SHA-1、SHA-256 |
| 编码转换 | URL 编解码 | 支持 encodeURIComponent / encodeURI 两种模式 |
| 编码转换 | JWT 工具 | 解析 Header/Payload + 过期状态 + HMAC 密钥生成器 |
| 生成器 | UUID 生成器 | 批量生成，支持大写/去连字符/加大括号 |
| 生成器 | 二维码工具 | 美化二维码（码点/码眼/配色/渐变/Logo）+ 图片解析 |
| 格式化 | JSON 格式化 | 美化/压缩/校验 + 可交互的展开折叠树形视图 |
| 格式化 | SQL 格式化 | 多方言（MySQL/PostgreSQL/SQLite），关键字大写 |
| 编辑器 | Markdown 编辑器 | 实时分栏预览，工具栏快捷插入 |
| 转换器 | 时间戳转换 | Unix 时间戳 ↔ 可读日期，实时当前时间，相对时间 |
| 转换器 | Cron 表达式 | 人类可读描述 + 下次执行时间 + 常用预设 |
| 文本处理 | 正则测试器 | 实时匹配高亮，分组提取，flags 可配 |

共 **12 个工具**，持续扩展中。

## 🛠️ 技术栈

- **框架**: Vue 3 + Composition API + TypeScript
- **构建**: Vite + @crxjs/vite-plugin (Manifest V3 HMR)
- **样式**: 原生 CSS Variables，深色/亮色主题切换
- **存储**: chrome.storage.local（收藏、主题偏好）

## 📦 安装

### 开发者模式加载

```bash
# 1. 克隆项目
git clone <repo-url> && cd forge

# 2. 安装依赖
pnpm install

# 3. 构建
pnpm build

# 4. 加载到 Chrome
#    打开 chrome://extensions/
#    开启「开发者模式」
#    点击「加载已解压的扩展程序」→ 选择 dist/ 目录
```

### 开发模式（HMR）

```bash
pnpm dev
```

启动 Vite 开发服务器后，Chrome 加载 `dist/` 目录即可实时热更新。

## 📂 项目结构

```
├── manifest.json           # Chrome MV3 配置
├── newtab.html             # 新标签页入口
├── src/
│   ├── main.ts             # 应用入口
│   ├── App.vue
│   ├── router/             # Vue Router（自动注册工具路由）
│   ├── components/
│   │   ├── layout/         # AppLayout / AppSidebar / AppHeader
│   │   └── common/         # CopyButton / InputOutput 等复用组件
│   ├── composables/        # useTheme / useFavorites / useToolRegistry
│   ├── tools/              # 各工具模块（每个工具一个目录）
│   │   ├── base64/
│   │   ├── hash/
│   │   ├── uuid/
│   │   ├── json-formatter/
│   │   ├── url-codec/
│   │   ├── markdown/
│   │   ├── qrcode/
│   │   ├── sql-formatter/
│   │   ├── timestamp/
│   │   ├── regex/
│   │   ├── cron/
│   │   └── jwt/
│   ├── styles/             # CSS 变量 / 重置 / 过渡动画 / 公共类
│   └── types/              # ToolDefinition 类型
├── public/icons/           # 扩展图标 + SVG Logo
└── docs/                   # 设计文档 & UI 原型
```

## 🔌 扩展新工具

新增工具只需 3 步：

1. 在 `src/tools/` 下创建目录，如 `src/tools/my-tool/`
2. 创建 `index.ts` 导出 `ToolDefinition`：

```typescript
import type { ToolDefinition } from '@/types/tool'

const tool: ToolDefinition = {
  id: 'my-tool',
  name: '我的工具',
  description: '工具描述',
  category: 'convert',
  icon: 'M12 2v20M2 12h20', // SVG path
  component: () => import('./MyTool.vue'),
  keywords: ['关键词'],
}

export default tool
```

3. 创建 `MyTool.vue` 组件

无需手动注册路由或修改导航——`useToolRegistry` 使用 `import.meta.glob` 自动扫描。

## 🎨 主题

支持深色（默认）和亮色主题，通过顶栏按钮切换。偏好存储在 chrome.storage.local 中。

配色基于 CSS Variables，主色调为冷紫 `#6E56CF`。

## 📄 License

MIT
