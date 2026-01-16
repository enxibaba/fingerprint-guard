// Options 页面脚本
;(async function () {
    'use strict'
    /* global logger */

    let config = null

    // DOM 元素
    const elements = {
        mainToggle: document.getElementById('mainToggle'),
        webrtcToggle: document.getElementById('webrtcToggle'),
        webrtcPolicy: document.getElementById('webrtcPolicy'),
        mediaToggle: document.getElementById('mediaToggle'),
        blockGetUserMedia: document.getElementById('blockGetUserMedia'),
        blockMediaDevices: document.getElementById('blockMediaDevices'),
        uaToggle: document.getElementById('uaToggle'),
        uaInput: document.getElementById('uaInput'),
        uaModifyNavigator: document.getElementById('uaModifyNavigator'),
        uaModifyHeaders: document.getElementById('uaModifyHeaders'),
        uaUserAgentData: document.getElementById('uaUserAgentData'),
        injectToggle: document.getElementById('injectToggle'),
        blockWebRTC: document.getElementById('blockWebRTC'),
        blockMediaInPage: document.getElementById('blockMediaInPage'),
        silentMode: document.getElementById('silentMode'),
        testWebRTC: document.getElementById('testWebRTC'),
        testFingerprint: document.getElementById('testFingerprint'),
        testIP: document.getElementById('testIP'),
        resetBtn: document.getElementById('resetBtn'),
        exportBtn: document.getElementById('exportBtn'),
        importBtn: document.getElementById('importBtn'),
        debugToggle: document.getElementById('debugToggle')
    }

    // 加载配置
    async function loadConfig() {
        return new Promise((resolve) => {
            chrome.runtime.sendMessage({ action: 'getConfig' }, (response) => {
                if (response && response.success) {
                    config = response.data
                    resolve(config)
                } else {
                    logger.error('Failed to load config')
                    resolve(null)
                }
            })
        })
    }

    // 保存配置
    async function saveConfig() {
        return new Promise((resolve) => {
            chrome.runtime.sendMessage(
                {
                    action: 'updateConfig',
                    data: config
                },
                (response) => {
                    if (response && response.success) {
                        resolve(true)
                    } else {
                        logger.error('Failed to save config')
                        resolve(false)
                    }
                }
            )
        })
    }

    // 更新 UI
    async function updateUI() {
        if (!config) return

        elements.mainToggle.checked = config.enabled
        elements.webrtcToggle.checked = config.webrtc.enabled
        elements.webrtcPolicy.value = config.webrtc.policy
        elements.mediaToggle.checked = config.mediaDevices.enabled
        elements.blockGetUserMedia.checked = config.mediaDevices.blockGetUserMedia
        elements.blockMediaDevices.checked = config.mediaDevices.blockMediaDevices
        elements.uaToggle.checked = config.userAgent.enabled
        elements.uaInput.value = config.userAgent.userAgent || ''
        elements.uaModifyNavigator.checked = config.userAgent.modifyNavigator
        elements.uaModifyHeaders.checked = config.userAgent.modifyHeaders
        elements.uaUserAgentData.checked = config.userAgent.userAgentData
        elements.injectToggle.checked = config.inject.enabled
        elements.blockWebRTC.checked = config.inject.blockWebRTC
        elements.blockMediaInPage.checked = config.inject.blockMediaDevices
        elements.silentMode.checked = config.inject.silentMode || false

        // 更新调试开关状态
        elements.debugToggle.checked = logger.isDebugEnabled()

        // 禁用/启用控件
        const disabled = !config.enabled
        const toggles = [
            elements.webrtcToggle,
            elements.webrtcPolicy,
            elements.mediaToggle,
            elements.blockGetUserMedia,
            elements.blockMediaDevices,
            elements.uaToggle,
            elements.uaInput,
            elements.uaModifyNavigator,
            elements.uaModifyHeaders,
            elements.uaUserAgentData,
            elements.injectToggle,
            elements.blockWebRTC,
            elements.blockMediaInPage,
            elements.silentMode
        ]
        toggles.forEach((el) => {
            if (el) {
                if (el === elements.uaInput) {
                    el.disabled = disabled || !config.userAgent.enabled
                } else {
                    el.disabled = disabled
                }
            }
        })
    }

    // 事件监听
    elements.mainToggle.addEventListener('change', async (e) => {
        config.enabled = e.target.checked
        await saveConfig()
        updateUI()
    })

    elements.webrtcToggle.addEventListener('change', async (e) => {
        config.webrtc.enabled = e.target.checked
        await saveConfig()
    })

    elements.webrtcPolicy.addEventListener('change', async (e) => {
        config.webrtc.policy = e.target.value
        await saveConfig()
    })

    elements.mediaToggle.addEventListener('change', async (e) => {
        config.mediaDevices.enabled = e.target.checked
        await saveConfig()
    })

    elements.blockGetUserMedia.addEventListener('change', async (e) => {
        config.mediaDevices.blockGetUserMedia = e.target.checked
        await saveConfig()
    })

    elements.blockMediaDevices.addEventListener('change', async (e) => {
        config.mediaDevices.blockMediaDevices = e.target.checked
        await saveConfig()
    })

    elements.uaToggle.addEventListener('change', async (e) => {
        config.userAgent.enabled = e.target.checked
        elements.uaInput.disabled = !config.enabled || !config.userAgent.enabled
        await saveConfig()
        updateUI()
    })

    elements.uaInput.addEventListener('input', async (e) => {
        config.userAgent.userAgent = e.target.value
        await saveConfig()
    })

    elements.uaModifyNavigator.addEventListener('change', async (e) => {
        config.userAgent.modifyNavigator = e.target.checked
        await saveConfig()
    })

    elements.uaModifyHeaders.addEventListener('change', async (e) => {
        config.userAgent.modifyHeaders = e.target.checked
        await saveConfig()
    })

    elements.uaUserAgentData.addEventListener('change', async (e) => {
        config.userAgent.userAgentData = e.target.checked
        await saveConfig()
    })

    elements.injectToggle.addEventListener('change', async (e) => {
        config.inject.enabled = e.target.checked
        await saveConfig()
    })

    elements.silentMode.addEventListener('change', async (e) => {
        config.inject.silentMode = e.target.checked
        await saveConfig()
    })

    elements.blockWebRTC.addEventListener('change', async (e) => {
        config.inject.blockWebRTC = e.target.checked
        await saveConfig()
    })

    elements.blockMediaInPage.addEventListener('change', async (e) => {
        config.inject.blockMediaDevices = e.target.checked
        await saveConfig()
    })

    // 调试开关
    elements.debugToggle.addEventListener('change', async (e) => {
        await logger.setDebugMode(e.target.checked)
        // 提示用户需要刷新页面才能生效
        if (e.target.checked) {
            alert('调试日志已启用。请刷新页面后生效。')
        } else {
            alert('调试日志已禁用。请刷新页面后生效。')
        }
    })

    // 测试按钮
    elements.testWebRTC.addEventListener('click', () => {
        chrome.tabs.create({ url: 'https://webbrowsertools.com/test-webrtc-leak/' })
    })

    elements.testFingerprint.addEventListener('click', () => {
        chrome.tabs.create({ url: 'https://browserleaks.com/canvas' })
    })

    elements.testIP.addEventListener('click', () => {
        chrome.tabs.create({ url: 'https://ipleak.net/' })
    })

    // 重置按钮
    elements.resetBtn.addEventListener('click', async () => {
        if (confirm('确定要重置所有设置吗？')) {
            chrome.runtime.sendMessage({ action: 'updateConfig', data: {} }, async () => {
                await loadConfig()
                updateUI()
                alert('设置已重置')
            })
        }
    })

    // 导出配置
    elements.exportBtn.addEventListener('click', () => {
        const dataStr = JSON.stringify(config, null, 2)
        const blob = new Blob([dataStr], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'fingerprint-guard-config.json'
        a.click()
        URL.revokeObjectURL(url)
    })

    // 导入配置
    elements.importBtn.addEventListener('click', () => {
        const input = document.createElement('input')
        input.type = 'file'
        input.accept = 'application/json'
        input.onchange = async (e) => {
            const file = e.target.files[0]
            if (file) {
                const text = await file.text()
                try {
                    const imported = JSON.parse(text)
                    chrome.runtime.sendMessage(
                        {
                            action: 'updateConfig',
                            data: imported
                        },
                        async () => {
                            await loadConfig()
                            updateUI()
                            alert('配置已导入')
                        }
                    )
                } catch (error) {
                    alert('配置文件格式错误')
                }
            }
        }
        input.click()
    })

    // 初始化
    await loadConfig()
    updateUI()

    // 监听配置更新
    chrome.runtime.onMessage.addListener((request) => {
        if (request.action === 'configUpdated') {
            config = request.data
            updateUI()
        }
    })
})()
