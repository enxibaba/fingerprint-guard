// Popup 脚本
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
        uaToggle: document.getElementById('uaToggle'),
        uaInput: document.getElementById('uaInput'),
        injectToggle: document.getElementById('injectToggle'),
        statusText: document.getElementById('statusText'),
        testBtn: document.getElementById('testBtn'),
        optionsBtn: document.getElementById('optionsBtn')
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
    function updateUI() {
        if (!config) return

        // 主开关
        elements.mainToggle.checked = config.enabled
        elements.statusText.textContent = config.enabled ? '已启用' : '已禁用'
        elements.statusText.style.color = config.enabled ? '#4CAF50' : '#999'

        // WebRTC
        elements.webrtcToggle.checked = config.webrtc.enabled
        elements.webrtcPolicy.value = config.webrtc.policy

        // 媒体设备
        elements.mediaToggle.checked = config.mediaDevices.enabled

        // User-Agent
        elements.uaToggle.checked = config.userAgent.enabled
        elements.uaInput.value = config.userAgent.userAgent || ''

        // 注入
        elements.injectToggle.checked = config.inject.enabled

        // 禁用/启用控件
        const disabled = !config.enabled
        elements.webrtcToggle.disabled = disabled
        elements.webrtcPolicy.disabled = disabled
        elements.mediaToggle.disabled = disabled
        elements.uaToggle.disabled = disabled
        elements.uaInput.disabled = disabled || !config.userAgent.enabled
        elements.injectToggle.disabled = disabled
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
        updateUI()
    })

    elements.webrtcPolicy.addEventListener('change', async (e) => {
        config.webrtc.policy = e.target.value
        await saveConfig()
    })

    elements.mediaToggle.addEventListener('change', async (e) => {
        config.mediaDevices.enabled = e.target.checked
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

    elements.injectToggle.addEventListener('change', async (e) => {
        config.inject.enabled = e.target.checked
        await saveConfig()
    })

    elements.testBtn.addEventListener('click', () => {
        chrome.tabs.create({
            url: 'https://webbrowsertools.com/test-webrtc-leak/'
        })
    })

    elements.optionsBtn.addEventListener('click', () => {
        chrome.runtime.openOptionsPage()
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
