// WebRTC 管理
// 引入日志工具
/* global logger */

const WebRTCManager = {
    // 更新 WebRTC 策略
    async updatePolicy(config) {
        if (!chrome.privacy || !chrome.privacy.network) {
            logger.info('WebRTC privacy API not available')
            return
        }

        try {
            const webrtcPolicy = chrome.privacy.network.webRTCIPHandlingPolicy

            if (config.enabled && config.webrtc.enabled) {
                // 设置 WebRTC 策略
                await new Promise((resolve, reject) => {
                    webrtcPolicy.set({ value: config.webrtc.policy }, () => {
                        if (chrome.runtime.lastError) {
                            reject(chrome.runtime.lastError)
                        } else {
                            resolve()
                        }
                    })
                })
            } else {
                // 恢复默认策略
                await new Promise((resolve, reject) => {
                    webrtcPolicy.set({ value: 'default' }, () => {
                        if (chrome.runtime.lastError) {
                            reject(chrome.runtime.lastError)
                        } else {
                            resolve()
                        }
                    })
                })
            }

            // 获取当前策略确认
            webrtcPolicy.get({}, (details) => {
                if (config.log) {
                    logger.log('WebRTC Policy:', details.value)
                }
            })
        } catch (error) {
            logger.error('Failed to update WebRTC policy:', error)
        }
    },

    // 获取当前策略
    async getCurrentPolicy() {
        return new Promise((resolve) => {
            if (!chrome.privacy || !chrome.privacy.network) {
                resolve(null)
                return
            }

            chrome.privacy.network.webRTCIPHandlingPolicy.get({}, (details) => {
                resolve(details.value)
            })
        })
    }
}
