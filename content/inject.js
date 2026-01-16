// 内容脚本注入器
;(function () {
    'use strict'

    // 从后台获取配置
    let config = null
    let injected = false

    // 获取配置
    async function loadConfig() {
        return new Promise((resolve) => {
            chrome.runtime.sendMessage({ action: 'getConfig' }, (response) => {
                if (response && response.success) {
                    config = response.data
                } else {
                    // 使用默认配置
                    config = {
                        enabled: true,
                        inject: { enabled: true, blockWebRTC: true, blockMediaDevices: true },
                        mediaDevices: { enabled: true, blockGetUserMedia: true, blockMediaDevices: true },
                        userAgent: { enabled: true, userAgent: '', modifyNavigator: true, modifyHeaders: true, userAgentData: true }
                    }
                }
                resolve(config)
            })
        })
    }

    // 注入阻止脚本
    function injectBlockers() {
        if (injected) return
        injected = true

        if (!config || !config.enabled) return

        // 首先注入配置和日志工具（所有注入脚本都需要）
        const configScript = document.createElement('script')
        configScript.src = chrome.runtime.getURL('lib/config.js')
        ;(document.head || document.documentElement).appendChild(configScript)

        const loggerScript = document.createElement('script')
        loggerScript.src = chrome.runtime.getURL('lib/logger.js')
        ;(document.head || document.documentElement).appendChild(loggerScript)

        // 先注入媒体设备阻止脚本（优先级更高，完全阻止 mediaDevices）
        if (config.inject.enabled && config.inject.blockMediaDevices) {
            const mediaScript = document.createElement('script')
            mediaScript.src = chrome.runtime.getURL('content/media-blocker.js')
            mediaScript.onload = function () {
                this.remove()
            }
            ;(document.head || document.documentElement).appendChild(mediaScript)
        }

        // 然后注入 WebRTC 阻止脚本（不处理 mediaDevices，由 media-blocker 处理）
        if (config.inject.enabled && config.inject.blockWebRTC) {
            // 设置静默模式标志（通过 postMessage 传递，避免 CSP）
            const silentMode = config.inject.silentMode === true

            const webrtcScript = document.createElement('script')
            webrtcScript.src = chrome.runtime.getURL('content/webrtc-blocker.js')
            webrtcScript.setAttribute('data-silent', String(silentMode))

            webrtcScript.onload = function () {
                // 通过 postMessage 传递静默模式设置
                window.postMessage(
                    {
                        type: '__FINGERPRINT_GUARD_SILENT__',
                        silent: silentMode
                    },
                    '*'
                )
                this.remove()
            }
            ;(document.head || document.documentElement).appendChild(webrtcScript)
        }

        // 注入 User-Agent 修改脚本
        if (config.userAgent.enabled && config.userAgent.modifyNavigator) {
            // 如果 UA 为空字符串，使用浏览器默认 UA（与 HTTP 请求头保持一致）
            const uaString = config.userAgent.userAgent || navigator.userAgent

            // 使用 postMessage 传递数据到页面上下文（避免 CSP 问题）
            // 先注入监听脚本，然后发送消息
            const uaScript = document.createElement('script')
            uaScript.src = chrome.runtime.getURL('content/ua-inject.js')

            // 通过 data 属性传递 UA（作为备用方案）
            uaScript.setAttribute('data-ua', uaString)
            uaScript.setAttribute('data-ua-data', String(config.userAgent.userAgentData !== false))

            uaScript.onload = function () {
                // 脚本加载后，通过 postMessage 传递数据（更可靠）
                window.postMessage(
                    {
                        type: '__FINGERPRINT_GUARD_UA__',
                        ua: uaString,
                        userAgentData: config.userAgent.userAgentData !== false
                    },
                    '*'
                )
                this.remove()
            }
            ;(document.head || document.documentElement).appendChild(uaScript)
        }
    }

    // 初始化
    ;(async function () {
        await loadConfig()

        // 立即注入（在页面加载前）
        if (document.readyState === 'loading') {
            injectBlockers()
        } else {
            // 如果文档已加载，立即注入
            injectBlockers()
        }

        // 监听配置更新
        chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
            if (request.action === 'configUpdated') {
                config = request.data
                injected = false
                injectBlockers()
                sendResponse({ success: true })
            }
            return true
        })
    })()
})()
