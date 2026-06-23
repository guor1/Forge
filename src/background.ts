// Service worker: 点击工具栏图标时打开 Forge 新标签页
chrome.action.onClicked.addListener(() => {
  chrome.tabs.create({ url: 'newtab.html' })
})
