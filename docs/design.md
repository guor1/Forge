# Forge 工具箱 — UI 设计方案

## 设计方向

**美学定位**: Linear 风格的极简现代感，但融入开发者工具的精密气质。
深色主题为主，大量留白，克制的动效，精确的排版。像一把瑞士军刀 — 每个工具触手可及，界面不抢注意力。

**记忆点**: 左侧导航采用"工具架"隐喻，工具图标带微妙的几何风格；切换工具时主区域有精致的淡入过渡。

---

## 整体布局

```
┌─────────────────────────────────────────────────────────┐
│  ⌘ Forge              🔍 搜索工具... (⌘+K)    ○ ● 主题 │  ← 顶栏 48px
├────────────┬────────────────────────────────────────────┤
│            │                                            │
│  收藏 ★    │         工具标题                           │
│  ─────     │         工具描述                           │
│  ★ JSON    │                                            │
│  ★ 时间戳  │  ┌──────────────────────────────────────┐  │
│            │  │                                      │  │
│  全部工具   │  │        工具主操作区域                  │  │
│  ─────     │  │                                      │  │
│  编码转换 ▸ │  │   输入区 → 操作按钮 → 输出区          │  │
│  生成器   ▸ │  │                                      │  │
│  格式化   ▸ │  │                                      │  │
│  编辑器   ▸ │  └──────────────────────────────────────┘  │
│            │                                            │
│            │                                            │
├────────────┴────────────────────────────────────────────┤
│  Forge v1.0                              Made with ♥   │  ← 底栏 32px
└─────────────────────────────────────────────────────────┘
```

**尺寸规范**:
- 左侧导航宽度: 220px（可折叠为 60px 图标模式）
- 顶栏高度: 48px
- 内容区内边距: 32px
- 最大内容宽度: 960px（居中）

---

## 配色方案

```
/* 深色主题 (默认) */
--bg-primary:     #0F0F12     /* 主背景 - 接近纯黑但带微暖 */
--bg-secondary:   #1A1A1F     /* 侧边栏/卡片背景 */
--bg-elevated:    #232329     /* 输入框/代码区背景 */
--border:         #2E2E35     /* 边框 - 极淡 */
--border-hover:   #3D3D45     /* 悬停边框 */

--text-primary:   #EDEDEF     /* 主文字 */
--text-secondary: #8B8B94     /* 次要文字 */
--text-tertiary:  #56565E     /* 禁用/占位符 */

--accent:         #6E56CF     /* 主强调色 - 冷紫 */
--accent-hover:   #7C66DC     /* 强调色悬停 */
--accent-subtle:  #6E56CF1A   /* 强调色背景 10% */

--success:        #30A46C     /* 成功/复制完成 */
--warning:        #F5A623     /* 警告 */
--error:          #E5484D     /* 错误 */

/* 亮色主题 */
--bg-primary:     #FAFAFA
--bg-secondary:   #FFFFFF
--bg-elevated:    #F5F5F5
--border:         #E8E8EC
--text-primary:   #1A1A1F
--text-secondary: #6F6F78
--accent:         #6E56CF
```

---

## 字体选择

```css
/* 标题/导航 — 几何无衬线，精致锐利 */
--font-display: 'Geist', 'SF Pro Display', system-ui;

/* 正文/描述 — 同族但 Regular weight */
--font-body: 'Geist', 'SF Pro Text', system-ui;

/* 代码/输入输出区 — 等宽，开发者友好 */
--font-mono: 'JetBrains Mono', 'Fira Code', monospace;
```

**排版层级**:
- 页面标题: 20px / 600 weight / letter-spacing -0.02em
- 工具标题: 16px / 500 weight
- 正文: 14px / 400 weight / line-height 1.5
- 代码区: 13px / 400 weight / line-height 1.6
- 标签/辅助: 12px / 500 weight / uppercase tracking 0.04em

---

## 工具分类

| 分类 | 工具 | 图标风格 |
|------|------|---------|
| 编码转换 | MD5/SHA 哈希, Base64, URL Encode/Decode, JWT 解析 | 🔐 锁/盾牌 |
| 生成器 | UUID, 二维码, 随机密码 | ⚡ 闪电/骰子 |
| 格式化 | JSON, SQL, XML | 📐 对齐/网格 |
| 编辑器 | Markdown | 📝 笔/文档 |
| 转换器 | 时间戳, 进制转换, 颜色转换 | 🔄 箭头/循环 |
| 文本处理 | 正则测试器, 文本对比 | 🔍 放大镜 |

---

## 核心交互模式

### 模式 A: 输入 → 转换 → 输出（双栏）

适用于: Base64, URL Encode, MD5, 时间戳转换

```
┌─────────────────────┐    ┌─────────────────────┐
│ 输入                │    │ 输出                │
│                     │ ⟷  │                     │
│ [多行文本框]        │    │ [只读文本框]        │
│                     │    │              [复制] │
└─────────────────────┘    └─────────────────────┘
        ┌─────────────────────────┐
        │  ○ Encode  ● Decode     │  ← 操作切换
        └─────────────────────────┘
```

### 模式 B: 输入 → 美化（单栏全宽）

适用于: JSON 格式化, SQL 格式化

```
┌─────────────────────────────────────────────┐
│ [格式化] [压缩] [复制] [清空]    缩进: 2 4  │  ← 工具栏
├─────────────────────────────────────────────┤
│                                             │
│  代码编辑器（语法高亮）                       │
│                                             │
│                                             │
└─────────────────────────────────────────────┘
```

### 模式 C: 配置 → 生成（生成器）

适用于: UUID, 密码生成, 二维码

```
┌──────────────┐  ┌──────────────────────────┐
│ 配置面板      │  │                          │
│              │  │      生成结果预览          │
│ 版本: v4     │  │                          │
│ 数量: 5      │  │  xxxx-xxxx-xxxx-xxxx     │
│ 格式: 大写   │  │  xxxx-xxxx-xxxx-xxxx     │
│              │  │  xxxx-xxxx-xxxx-xxxx     │
│ [生成]       │  │                          │
└──────────────┘  └──────────────────────────┘
```

### 模式 D: 全屏编辑器

适用于: Markdown 编辑器, 正则测试器

```
┌────────────────────┬────────────────────────┐
│ 编辑区             │ 实时预览区              │
│                    │                        │
│ # Hello World      │ Hello World            │
│ Some **bold**      │ Some bold text         │
│                    │                        │
└────────────────────┴────────────────────────┘
```

---

## 动效规范

- **页面切换**: 内容区 opacity 0→1 + translateY 8px→0, duration 200ms, ease-out
- **侧边栏悬停**: 背景色过渡 150ms
- **按钮交互**: scale 0.97 on press, 100ms
- **复制成功**: 图标变为 ✓ + 轻微 scale pulse, 保持 1.5s 后恢复
- **搜索框**: 展开时 width 过渡 250ms cubic-bezier(0.4, 0, 0.2, 1)
- **工具卡片**: hover 时 border-color 变亮 + 微弱 box-shadow

**原则**: 动效用于确认操作和引导视线，不做装饰性动画。所有动效 < 300ms。

---

## 组件架构（Vue 3）

```
src/
├── components/
│   ├── layout/
│   │   ├── AppSidebar.vue        # 侧边栏导航
│   │   ├── AppHeader.vue         # 顶栏（搜索 + 主题切换）
│   │   ├── AppLayout.vue         # 整体布局容器
│   │   └── ToolPage.vue          # 工具页通用包装
│   ├── common/
│   │   ├── CodeEditor.vue        # 代码编辑器（基于 CodeMirror）
│   │   ├── CopyButton.vue        # 复制按钮 + 成功反馈
│   │   ├── InputOutput.vue       # 双栏输入输出模板
│   │   ├── ToolBar.vue           # 工具操作栏
│   │   └── ThemeToggle.vue       # 主题切换
│   └── icons/                    # 自定义 SVG 图标
├── tools/
│   ├── hash/                     # MD5/SHA 哈希
│   ├── base64/                   # Base64 编解码
│   ├── uuid/                     # UUID 生成器
│   ├── json-formatter/           # JSON 格式化
│   ├── url-codec/                # URL 编解码
│   ├── markdown/                 # Markdown 编辑器
│   ├── qrcode/                   # 二维码生成/解析
│   ├── sql-formatter/            # SQL 格式化
│   ├── timestamp/                # 时间戳转换
│   └── regex/                    # 正则测试器
├── composables/
│   ├── useTheme.ts               # 主题管理
│   ├── useFavorites.ts           # 收藏管理
│   ├── useToolRegistry.ts        # 工具注册中心
│   └── useHistory.ts             # 操作历史
├── router/
│   └── index.ts                  # 路由（每个工具一个路由）
├── styles/
│   ├── variables.css             # CSS 变量
│   ├── reset.css                 # 样式重置
│   └── transitions.css           # 过渡动画
└── types/
    └── tool.ts                   # 工具类型定义
```

---

## 工具注册机制（支持扩展）

每个工具是一个独立模块，通过统一接口注册：

```typescript
interface ToolDefinition {
  id: string
  name: string
  description: string
  category: 'encode' | 'generate' | 'format' | 'editor' | 'convert' | 'text'
  icon: Component
  component: () => Promise<Component>  // 懒加载
  keywords: string[]                   // 搜索关键词
}
```

新增工具只需在 `tools/` 下创建目录，导出符合接口的定义即可自动注册到导航和搜索。

---

## 关键交互细节

1. **⌘+K 全局搜索**: 模态框，模糊匹配工具名和关键词，键盘导航
2. **一键复制**: 所有输出区域右上角常驻复制按钮，复制后显示 ✓
3. **自动转换**: 编码类工具输入后自动计算输出（防抖 300ms），无需点按钮
4. **收藏置顶**: 常用工具可收藏，出现在侧边栏顶部
5. **本地持久化**: 收藏、主题偏好、上次使用的工具存储在 chrome.storage.local
6. **响应式**: 侧边栏在窄屏自动折叠为图标模式
