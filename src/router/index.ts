import { createRouter, createWebHashHistory, type RouteRecordRaw } from 'vue-router'
import { useToolRegistry } from '@/composables/useToolRegistry'
import AppLayout from '@/components/layout/AppLayout.vue'

const { allTools } = useToolRegistry()

const toolRoutes: RouteRecordRaw[] = allTools.map((tool) => ({
  path: `/tool/${tool.id}`,
  name: tool.id,
  component: tool.component,
  meta: { toolId: tool.id },
}))

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: AppLayout,
    children: [
      {
        path: '',
        redirect: allTools.length ? `/tool/${allTools[0].id}` : '/',
      },
      ...toolRoutes,
    ],
  },
]

export const router = createRouter({
  history: createWebHashHistory(),
  routes,
})
