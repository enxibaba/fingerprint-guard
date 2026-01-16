// Service Worker - 后台服务
importScripts('lib/storage.js', 'lib/webrtc.js', 'lib/useragent.js', 'lib/config.js', 'lib/logger.js')

// 初始化
chrome.runtime.onInstalled.addListener(async () => {
    await init()
    await updateContextMenu()
})

chrome.runtime.onStartup.addListener(async () => {
    await init()
    await updateContextMenu()
})

// 初始化配置
async function init() {
    const config = await Storage.getConfig()
    await WebRTCManager.updatePolicy(config)
    await UserAgentManager.updateRules(config)
    await updateBadge(config)
}

// 更新上下文菜单
async function updateContextMenu() {
    chrome.contextMenus.removeAll(() => {
        chrome.contextMenus.create({
            id: 'test-webrtc',
            title: '测试 WebRTC 泄露',
            contexts: ['action']
        })

        chrome.contextMenus.create({
            id: 'toggle-all',
            title: '切换所有保护',
            contexts: ['action']
        })
    })
}

// 处理上下文菜单点击
chrome.contextMenus.onClicked.addListener(async (info) => {
    if (info.menuItemId === 'test-webrtc') {
        chrome.tabs.create({
            url: 'https://webbrowsertools.com/test-webrtc-leak/'
        })
    } else if (info.menuItemId === 'toggle-all') {
        const config = await Storage.getConfig()
        config.enabled = !config.enabled
        await Storage.saveConfig(config)
        await init()
    }
})

// 处理扩展图标点击
chrome.action.onClicked.addListener(async () => {
    // 如果设置了 popup，这个不会触发
    // 但如果没有 popup，可以在这里处理
})

// 处理来自 content script 和 popup 的消息
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    handleMessage(request, sender, sendResponse)
    return true // 保持消息通道开放
})

async function handleMessage(request, sender, sendResponse) {
    try {
        switch (request.action) {
            case 'getConfig':
                const config = await Storage.getConfig()
                sendResponse({ success: true, data: config })
                break

            case 'updateConfig':
                await Storage.saveConfig(request.data)
                await init()
                // 通知所有标签页更新
                chrome.tabs.query({}, (tabs) => {
                    tabs.forEach((tab) => {
                        chrome.tabs
                            .sendMessage(tab.id, {
                                action: 'configUpdated',
                                data: request.data
                            })
                            .catch(() => {})
                    })
                })
                sendResponse({ success: true })
                break

            case 'updateBadge':
                const cfg = await Storage.getConfig()
                await updateBadge(cfg)
                sendResponse({ success: true })
                break

            default:
                sendResponse({ success: false, error: 'Unknown action' })
        }
    } catch (error) {
        sendResponse({ success: false, error: error.message })
    }
}

// 更新徽章显示
async function updateBadge(config) {
    if (config.enabled) {
        chrome.action.setBadgeText({ text: '✓' })
        chrome.action.setBadgeBackgroundColor({ color: '#4CAF50' })
    } else {
        chrome.action.setBadgeText({ text: '' })
    }

    const status = config.enabled ? '已启用' : '已禁用'
    chrome.action.setTitle({ title: `指纹保护: ${status}` })
}

// 监听存储变化
chrome.storage.onChanged.addListener(async (changes, areaName) => {
    if (areaName === 'local' && changes.config) {
        await init()
    }
})
