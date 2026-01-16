// 存储管理
const Storage = {
    // 默认配置 - 所有功能默认开启
    defaultConfig: {
        enabled: true,
        webrtc: {
            enabled: true,
            policy: 'disable_non_proxied_udp' // default, disable_non_proxied_udp, public_and_private_interfaces, public_interface_only
        },
        mediaDevices: {
            enabled: true,
            blockGetUserMedia: true,
            blockMediaDevices: true
        },
        inject: {
            enabled: true,
            blockWebRTC: true,
            blockMediaDevices: true,
            silentMode: true // 静默模式：不抛出错误，而是返回 null/空对象
        },
        userAgent: {
            enabled: true,
            userAgent: '', // 空字符串表示使用默认 UA，或设置自定义 UA
            modifyNavigator: true, // 修改页面中的 navigator 对象
            modifyHeaders: true, // 修改 HTTP 请求头
            userAgentData: true // 支持 navigator.userAgentData
        }
    },

    // 获取配置
    async getConfig() {
        return new Promise((resolve) => {
            chrome.storage.local.get(['config'], (result) => {
                const config = result.config || {}
                // 合并默认配置
                resolve({
                    ...this.defaultConfig,
                    ...config,
                    webrtc: { ...this.defaultConfig.webrtc, ...(config.webrtc || {}) },
                    mediaDevices: { ...this.defaultConfig.mediaDevices, ...(config.mediaDevices || {}) },
                    inject: { ...this.defaultConfig.inject, ...(config.inject || {}) },
                    userAgent: { ...this.defaultConfig.userAgent, ...(config.userAgent || {}) }
                })
            })
        })
    },

    // 保存配置
    async saveConfig(config) {
        return new Promise((resolve) => {
            chrome.storage.local.set({ config }, () => {
                resolve()
            })
        })
    },

    // 重置配置
    async resetConfig() {
        return this.saveConfig({})
    }
}
