import type { ToolDefinition, ToolCategory } from '@/types/tool'
import { categoryLabels } from '@/types/tool'

// 自动扫描所有 tools/*/index.ts，无需手动注册
const modules = import.meta.glob<{ default: ToolDefinition }>('@/tools/*/index.ts', {
  eager: true,
})

const tools: ToolDefinition[] = Object.values(modules)
  .map((m) => m.default)
  .filter(Boolean)

// 分类排序（保持导航顺序稳定）
const categoryOrder: ToolCategory[] = ['encode', 'generate', 'format', 'editor', 'convert', 'text']

export interface ToolGroup {
  category: ToolCategory
  label: string
  tools: ToolDefinition[]
}

export function useToolRegistry() {
  const allTools = tools

  const getToolById = (id: string) => allTools.find((t) => t.id === id)

  const groupedTools = (): ToolGroup[] => {
    return categoryOrder
      .map((category) => ({
        category,
        label: categoryLabels[category],
        tools: allTools.filter((t) => t.category === category),
      }))
      .filter((g) => g.tools.length > 0)
  }

  const searchTools = (query: string): ToolDefinition[] => {
    const q = query.trim().toLowerCase()
    if (!q) return allTools
    return allTools.filter((t) => {
      return (
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.keywords.some((k) => k.toLowerCase().includes(q))
      )
    })
  }

  return { allTools, getToolById, groupedTools, searchTools }
}
