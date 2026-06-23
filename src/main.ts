import { createApp } from 'vue'
import { router } from './router'
import App from './App.vue'

// md-editor-v3：注入本地依赖，避免从 CDN 加载（扩展 CSP 会拦截外部脚本）
// 使用 common 构建（约 35 种常用语言）以减小体积
import { config } from 'md-editor-v3'
import hljs from 'highlight.js/lib/common'
import 'highlight.js/styles/atom-one-dark.css'

config({
  editorExtensions: {
    highlight: { instance: hljs },
  },
})

import './styles/variables.css'
import './styles/reset.css'
import './styles/transitions.css'
import './styles/tools.css'

createApp(App).use(router).mount('#app')
