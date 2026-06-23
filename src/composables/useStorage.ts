// 统一存储封装：扩展环境用 chrome.storage.local，普通环境降级到 localStorage
const hasChromeStorage =
  typeof chrome !== 'undefined' && !!chrome.storage && !!chrome.storage.local

export async function storageGet<T>(key: string, fallback: T): Promise<T> {
  if (hasChromeStorage) {
    const result = await chrome.storage.local.get(key)
    return (result[key] as T) ?? fallback
  }
  const raw = localStorage.getItem(key)
  if (raw === null) return fallback
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export async function storageSet<T>(key: string, value: T): Promise<void> {
  // 关键：Vue 的 ref/reactive 是 Proxy，直接传给 chrome.storage.local.set
  // 会因结构化克隆失败抛 DataCloneError，导致写入静默失败。
  // 先做一次 JSON 往返，转成纯对象再写。
  const plain = JSON.parse(JSON.stringify(value))
  if (hasChromeStorage) {
    await chrome.storage.local.set({ [key]: plain })
    return
  }
  localStorage.setItem(key, JSON.stringify(plain))
}
