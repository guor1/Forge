<script setup lang="ts">
import { ref, computed } from 'vue'
import { MdEditor } from 'md-editor-v3'
import 'md-editor-v3/lib/style.css'
import { useTheme } from '@/composables/useTheme'

const { theme } = useTheme()

const editorTheme = computed(() => (theme.value === 'dark' ? 'dark' : 'light'))

const text = ref(`# Markdown 编辑器

## 功能演示

这是一个功能完整的 Markdown 编辑器，支持 **GFM 语法**。

### 文本样式

- **粗体**、*斜体*、~~删除线~~
- \`行内代码\`
- [链接](https://github.com)

### 任务列表

- [x] 已完成
- [ ] 待办事项

### 表格

| 功能 | 状态 |
|------|------|
| GFM 语法 | ✅ |
| 代码高亮 | ✅ |
| 暗色主题 | ✅ |
| 公式/图表 | 🔜 |

### 代码块

\`\`\`typescript
function greet(name: string): string {
  return \`Hello, \${name}!\`
}
\`\`\`

\`\`\`sql
SELECT u.name, COUNT(o.id) AS orders
FROM users u
LEFT JOIN orders o ON o.user_id = u.id
GROUP BY u.name;
\`\`\`

> 💡 支持完整 GFM 语法：标题、列表、表格、任务列表、代码高亮、引用等

---

尝试使用上方工具栏编辑内容，右侧实时预览。
`)
</script>

<template>
  <div>
    <div class="tool-header">
      <h1 class="tool-title">Markdown 编辑器</h1>
      <p class="tool-desc">支持 GFM 语法、代码高亮、实时预览</p>
    </div>

    <div class="md-wrap">
      <MdEditor
        v-model="text"
        :theme="editorTheme"
        preview-theme="github"
        code-theme="atom"
        language="zh-CN"
        :show-code-row-number="true"
        :tab-width="2"
        placeholder="开始编写 Markdown…"
      />
    </div>
  </div>
</template>

<style scoped>
.md-wrap {
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  height: calc(100vh - 150px);
}
.md-wrap :deep(.md-editor) {
  height: 100%;
}
</style>
