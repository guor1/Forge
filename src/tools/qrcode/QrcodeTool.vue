<script setup lang="ts">
import { ref, reactive, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import QRCodeStyling from 'qr-code-styling'
import type { Options, DotType, CornerSquareType, CornerDotType } from 'qr-code-styling'
import jsQR from 'jsqr'
import CopyButton from '@/components/common/CopyButton.vue'

type Tab = 'generate' | 'scan'
type ErrorLevel = 'L' | 'M' | 'Q' | 'H'

const activeTab = ref<Tab>('generate')

// ---- Generate state ----
const text = ref('https://github.com')
const genError = ref('')
const qrContainerRef = ref<HTMLDivElement | null>(null)

const options = reactive({
  size: 280,
  level: 'M' as ErrorLevel,
  // 颜色
  dotColor: '#000000',
  bgColor: '#ffffff',
  useGradient: false,
  dotColor2: '#6e56cf',
  cornerColor: '#000000',
  // 形状
  dotType: 'square' as DotType,
  cornerSquareType: 'square' as CornerSquareType,
  cornerDotType: 'square' as CornerDotType,
  // Logo
  logoUrl: '',
  logoSize: 0.3,
  logoMargin: 8,
})

// QR code instance
let qrCode: QRCodeStyling | null = null
let debounceTimer: ReturnType<typeof setTimeout> | null = null

function buildOptions(): Options {
  const dotsGradient = options.useGradient
    ? {
        type: 'linear' as const,
        rotation: 0,
        colorStops: [
          { offset: 0, color: options.dotColor },
          { offset: 1, color: options.dotColor2 },
        ],
      }
    : undefined

  return {
    width: options.size,
    height: options.size,
    type: 'canvas',
    data: text.value || ' ',
    image: options.logoUrl || undefined,
    qrOptions: { errorCorrectionLevel: options.level },
    dotsOptions: {
      color: dotsGradient ? undefined : options.dotColor,
      type: options.dotType,
      gradient: dotsGradient,
    },
    backgroundOptions: { color: options.bgColor },
    cornersSquareOptions: {
      color: options.cornerColor,
      type: options.cornerSquareType,
    },
    cornersDotOptions: {
      color: options.cornerColor,
      type: options.cornerDotType,
    },
    imageOptions: {
      crossOrigin: 'anonymous',
      margin: options.logoMargin,
      imageSize: options.logoSize,
    },
  }
}

function generate() {
  genError.value = ''
  try {
    if (qrCode) {
      qrCode.update(buildOptions())
    }
  } catch (e) {
    genError.value = e instanceof Error ? e.message : String(e)
  }
}

function scheduleGenerate() {
  if (debounceTimer) clearTimeout(debounceTimer)
  debounceTimer = setTimeout(generate, 300)
}

watch([text, () => ({ ...options })], scheduleGenerate, { deep: true })

function downloadFile(ext: 'png' | 'svg') {
  qrCode?.download({ name: 'qrcode', extension: ext })
}

// Logo upload
const logoInputRef = ref<HTMLInputElement | null>(null)
function triggerLogoUpload() { logoInputRef.value?.click() }
function onLogoChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    options.logoUrl = reader.result as string
    if (options.level !== 'H') options.level = 'H'
  }
  reader.readAsDataURL(file)
}
function clearLogo() {
  options.logoUrl = ''
  if (logoInputRef.value) logoInputRef.value.value = ''
}

// ---- Scan state ----
const scanResult = ref('')
const scanError = ref('')
const scanPreview = ref('')
const isDragover = ref(false)
const fileInputRef = ref<HTMLInputElement | null>(null)

function triggerFileSelect() { fileInputRef.value?.click() }
function onFileChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (file) decodeFile(file)
}
function onDrop(e: DragEvent) {
  isDragover.value = false
  const file = e.dataTransfer?.files?.[0]
  if (file) decodeFile(file)
}

function decodeFile(file: File) {
  scanResult.value = ''
  scanError.value = ''
  if (scanPreview.value) {
    URL.revokeObjectURL(scanPreview.value)
    scanPreview.value = ''
  }
  if (!file.type.startsWith('image/')) {
    scanError.value = '请上传图片文件'
    return
  }
  const previewUrl = URL.createObjectURL(file)
  scanPreview.value = previewUrl
  const img = new Image()
  img.onload = () => {
    try {
      const canvas = document.createElement('canvas')
      canvas.width = img.naturalWidth
      canvas.height = img.naturalHeight
      const ctx = canvas.getContext('2d')
      if (!ctx) { scanError.value = '无法创建画布上下文'; return }
      ctx.drawImage(img, 0, 0)
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
      const code = jsQR(imageData.data, imageData.width, imageData.height)
      if (code) { scanResult.value = code.data }
      else { scanError.value = '未能识别二维码' }
    } catch (err) {
      scanError.value = err instanceof Error ? err.message : String(err)
    }
  }
  img.onerror = () => { scanError.value = '图片加载失败' }
  img.src = previewUrl
}

onMounted(async () => {
  await nextTick()
  if (qrContainerRef.value) {
    qrCode = new QRCodeStyling(buildOptions())
    qrCode.append(qrContainerRef.value)
  }
})

onBeforeUnmount(() => {
  if (debounceTimer) clearTimeout(debounceTimer)
  if (scanPreview.value) URL.revokeObjectURL(scanPreview.value)
})
</script>

<template>
  <div>
    <div class="tool-header">
      <h1 class="tool-title">二维码工具</h1>
      <p class="tool-desc">生成美化二维码、解析二维码图片</p>
    </div>

    <div class="toolbar">
      <div class="segmented">
        <button :class="{ active: activeTab === 'generate' }" @click="activeTab = 'generate'">生成</button>
        <button :class="{ active: activeTab === 'scan' }" @click="activeTab = 'scan'">解析</button>
      </div>
    </div>

    <!-- Generate -->
    <div v-show="activeTab === 'generate'" class="qr-grid">
      <!-- 左侧：配置 -->
      <div class="card qr-config">
        <!-- 内容 -->
        <div class="config-section">
          <div class="config-section-title">内容</div>
          <div class="config-row">
            <textarea v-model="text" class="field-input qr-textarea" rows="2" placeholder="请输入内容"></textarea>
          </div>
        </div>

        <div class="divider"></div>

        <!-- 颜色 -->
        <div class="config-section">
          <div class="config-section-title">颜色</div>
          <div class="color-inline">
            <div class="color-item">
              <label>码点颜色</label>
              <div class="color-row">
                <div class="color-swatch" :style="{ background: options.dotColor }">
                  <input type="color" v-model="options.dotColor" />
                </div>
                <span class="color-hex">{{ options.dotColor.toUpperCase() }}</span>
              </div>
            </div>
            <div class="color-item">
              <label>码眼颜色</label>
              <div class="color-row">
                <div class="color-swatch" :style="{ background: options.cornerColor }">
                  <input type="color" v-model="options.cornerColor" />
                </div>
                <span class="color-hex">{{ options.cornerColor.toUpperCase() }}</span>
              </div>
            </div>
            <div class="color-item">
              <label>背景颜色</label>
              <div class="color-row">
                <div class="color-swatch" :style="{ background: options.bgColor }">
                  <input type="color" v-model="options.bgColor" />
                </div>
                <span class="color-hex">{{ options.bgColor.toUpperCase() }}</span>
              </div>
            </div>
            <div class="color-item">
              <label>码点渐变</label>
              <div class="color-row">
                <label class="checkbox-inline">
                  <input type="checkbox" v-model="options.useGradient" /> 启用
                </label>
                <template v-if="options.useGradient">
                  <div class="color-swatch" :style="{ background: options.dotColor2 }">
                    <input type="color" v-model="options.dotColor2" />
                  </div>
                  <span class="color-hex">{{ options.dotColor2.toUpperCase() }}</span>
                </template>
              </div>
            </div>
          </div>
        </div>

        <div class="divider"></div>

        <!-- 形状 -->
        <div class="config-section">
          <div class="config-section-title">形状</div>
          <div class="config-row-inline">
            <div class="config-row">
              <label>码点样式</label>
              <select v-model="options.dotType" class="field-input">
                <option value="square">方形 square</option>
                <option value="dots">圆点 dots</option>
                <option value="rounded">圆角 rounded</option>
                <option value="classy">经典 classy</option>
                <option value="classy-rounded">经典圆角</option>
                <option value="extra-rounded">超圆角</option>
              </select>
            </div>
            <div class="config-row">
              <label>码眼外框</label>
              <select v-model="options.cornerSquareType" class="field-input">
                <option value="square">方形 square</option>
                <option value="dot">圆形 dot</option>
                <option value="extra-rounded">圆角 rounded</option>
              </select>
            </div>
            <div class="config-row">
              <label>码眼内点</label>
              <select v-model="options.cornerDotType" class="field-input">
                <option value="square">方形 square</option>
                <option value="dot">圆形 dot</option>
              </select>
            </div>
          </div>
        </div>

        <div class="divider"></div>

        <!-- 尺寸 & 容错 -->
        <div class="config-section">
          <div class="config-section-title">选项</div>
          <div class="config-row-inline">
            <div class="config-row">
              <label>尺寸 (px)</label>
              <input v-model.number="options.size" type="number" min="128" max="1024" step="8" class="field-input" />
            </div>
            <div class="config-row">
              <label>容错级别</label>
              <select v-model="options.level" class="field-input">
                <option value="L">L (7%)</option>
                <option value="M">M (15%)</option>
                <option value="Q">Q (25%)</option>
                <option value="H">H (30%)</option>
              </select>
              <span class="config-hint">容错越高越耐遮挡/污损；放 Logo 会盖住部分码点，建议选 H</span>
            </div>
          </div>
        </div>

        <div class="divider"></div>

        <!-- Logo -->
        <div class="config-section">
          <div class="config-section-title">Logo</div>
          <div class="logo-area">
            <div class="logo-thumb" :class="{ 'has-logo': options.logoUrl }">
              <img v-if="options.logoUrl" :src="options.logoUrl" alt="logo" />
              <span v-else>+</span>
            </div>
            <button class="btn" @click="triggerLogoUpload">上传图片</button>
            <button v-if="options.logoUrl" class="btn btn-ghost" @click="clearLogo">移除</button>
            <input ref="logoInputRef" type="file" accept="image/*" hidden @change="onLogoChange" />
          </div>
          <template v-if="options.logoUrl">
            <div class="config-row-inline">
              <div class="config-row">
                <label>占比</label>
                <div class="range-row">
                  <input type="range" v-model.number="options.logoSize" min="0.1" max="0.5" step="0.05" />
                  <span>{{ Math.round(options.logoSize * 100) }}%</span>
                </div>
              </div>
              <div class="config-row">
                <label>留白</label>
                <div class="range-row">
                  <input type="range" v-model.number="options.logoMargin" min="0" max="20" step="1" />
                  <span>{{ options.logoMargin }}px</span>
                </div>
              </div>
            </div>
          </template>
        </div>
      </div>

      <!-- 右侧：预览 -->
      <div class="qr-preview-col">
        <div class="card qr-preview">
          <div ref="qrContainerRef" class="qr-canvas-wrap"></div>
        </div>
        <div class="qr-download-row">
          <button class="btn btn-primary" @click="downloadFile('png')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            PNG
          </button>
          <button class="btn" @click="downloadFile('svg')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            SVG
          </button>
        </div>
        <p v-if="genError" class="qr-error">{{ genError }}</p>
      </div>
    </div>

    <!-- Scan -->
    <div v-show="activeTab === 'scan'">
      <div
        class="drop-zone"
        :class="{ dragover: isDragover }"
        @click="triggerFileSelect"
        @dragover.prevent="isDragover = true"
        @dragleave.prevent="isDragover = false"
        @drop.prevent="onDrop"
      >
        <p>点击或拖拽图片到此处以解析二维码</p>
        <input ref="fileInputRef" type="file" accept="image/*" hidden @change="onFileChange" />
      </div>
      <div v-if="scanPreview" class="scan-preview-wrap">
        <img :src="scanPreview" alt="上传的图片" class="scan-preview-img" />
      </div>
      <div v-if="scanError" class="scan-result scan-result--error">{{ scanError }}</div>
      <div v-if="scanResult" class="scan-result">
        <div style="display: flex; justify-content: space-between; gap: 12px; align-items: flex-start;">
          <span>{{ scanResult }}</span>
          <CopyButton :text="scanResult" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.qr-grid {
  display: grid;
  grid-template-columns: 7fr 3fr;
  gap: 24px;
  align-items: start;
  margin-top: 16px;
}

/* 左侧配置 */
.qr-config {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}
.config-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.config-section-title {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--text-tertiary);
}
.config-row {
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.config-row > label {
  font-size: 12px;
  font-weight: 500;
  color: var(--text-secondary);
}
.config-hint {
  font-size: 11px;
  color: var(--text-tertiary);
  line-height: 1.4;
}
.qr-textarea {
  font-family: var(--font-mono);
  resize: vertical;
  min-height: 56px;
  line-height: 1.5;
}
.divider {
  height: 1px;
  background: var(--border);
}
.config-row-inline {
  display: flex;
  gap: 16px;
}
.config-row-inline > .config-row {
  flex: 1;
}

/* 颜色 */
.color-inline {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}
.color-item {
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.color-item > label {
  font-size: 12px;
  font-weight: 500;
  color: var(--text-secondary);
}
.color-row {
  display: flex;
  align-items: center;
  gap: 10px;
}
.color-swatch {
  width: 28px;
  height: 28px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  cursor: pointer;
  position: relative;
  overflow: hidden;
  flex-shrink: 0;
}
.color-swatch input {
  position: absolute;
  inset: -4px;
  width: calc(100% + 8px);
  height: calc(100% + 8px);
  padding: 0;
  border: none;
  cursor: pointer;
}
.color-hex {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--text-tertiary);
}
.checkbox-inline {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: var(--text-primary);
  cursor: pointer;
}
.checkbox-inline input {
  accent-color: var(--accent);
  width: 14px;
  height: 14px;
}

/* Logo */
.logo-area {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.logo-thumb {
  width: 36px;
  height: 36px;
  border-radius: var(--radius-sm);
  background: var(--bg-elevated);
  border: 1px dashed var(--border);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-tertiary);
  font-size: 16px;
  overflow: hidden;
  flex-shrink: 0;
}
.logo-thumb.has-logo {
  border-style: solid;
}
.logo-thumb img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.range-row {
  display: flex;
  align-items: center;
  gap: 10px;
}
.range-row input[type='range'] {
  flex: 1;
  accent-color: var(--accent);
}
.range-row span {
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--text-tertiary);
  min-width: 36px;
  text-align: right;
}

/* 右侧预览 */
.qr-preview-col {
  position: sticky;
  top: 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}
.qr-preview {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  width: 100%;
  min-height: 300px;
}
.qr-canvas-wrap :deep(canvas),
.qr-canvas-wrap :deep(svg) {
  border-radius: var(--radius-md);
  max-width: 100%;
  height: auto;
}
.qr-download-row {
  display: flex;
  gap: 8px;
}
.qr-error {
  color: var(--error);
  font-size: 13px;
}

/* Scan */
.drop-zone {
  border: 2px dashed var(--border);
  border-radius: var(--radius-lg);
  padding: 40px;
  text-align: center;
  color: var(--text-tertiary);
  cursor: pointer;
  transition: all var(--transition-fast);
}
.drop-zone:hover,
.drop-zone.dragover {
  border-color: var(--accent);
  background: var(--accent-subtle);
}
.scan-preview-wrap {
  margin-top: 16px;
  display: flex;
  justify-content: center;
  padding: 16px;
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
}
.scan-preview-img {
  max-width: 100%;
  max-height: 320px;
  border-radius: var(--radius-md);
  object-fit: contain;
}
.scan-result {
  margin-top: 16px;
  padding: 14px;
  background: var(--bg-elevated);
  border-radius: var(--radius-md);
  font-family: var(--font-mono);
  font-size: 13px;
  word-break: break-all;
}
.scan-result--error {
  color: var(--error);
  background: var(--error-subtle);
}

@media (max-width: 860px) {
  .qr-grid {
    grid-template-columns: 1fr;
  }
  .qr-preview-col {
    position: static;
  }
  .config-cols,
  .config-cols-2 {
    grid-template-columns: 1fr;
  }
}
</style>
