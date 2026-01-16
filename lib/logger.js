// 日志工具类
// 提供统一的日志管理，支持根据配置启用/禁用日志输出

class Logger {
    constructor() {
        this.debugEnabled = false
        this.init()
    }

    // 初始化日志配置
    async init() {
        try {
            // 从 storage 读取调试配置
            if (typeof chrome !== 'undefined' && chrome.storage) {
                const result = await chrome.storage.local.get(Config.DEBUG.STORAGE_KEY)
                this.debugEnabled = result[Config.DEBUG.STORAGE_KEY] || Config.DEBUG.ENABLED
            } else {
                // 如果不在扩展环境中，使用默认配置
                this.debugEnabled = Config.DEBUG.ENABLED
            }
        } catch (error) {
            // 初始化失败，使用默认配置
            this.debugEnabled = Config.DEBUG.ENABLED
        }
    }

    // 设置调试模式
    async setDebugMode(enabled) {
        this.debugEnabled = enabled
        try {
            if (typeof chrome !== 'undefined' && chrome.storage) {
                await chrome.storage.local.set({ [Config.DEBUG.STORAGE_KEY]: enabled })
            }
        } catch (error) {
            console.error('Failed to save debug mode:', error)
        }
    }

    // 获取当前调试模式状态
    isDebugEnabled() {
        return this.debugEnabled
    }

    // 日志输出方法
    log(...args) {
        if (this.debugEnabled) {
            console.log(...args)
        }
    }

    info(...args) {
        if (this.debugEnabled) {
            console.info(...args)
        }
    }

    warn(...args) {
        if (this.debugEnabled) {
            console.warn(...args)
        }
    }

    // error 总是输出，因为错误信息很重要
    error(...args) {
        console.error(...args)
    }

    debug(...args) {
        if (this.debugEnabled) {
            console.debug(...args)
        }
    }
}

// 创建全局单例
const logger = new Logger()

// 同步方式获取调试状态（用于 content script）
if (typeof chrome !== 'undefined' && chrome.storage) {
    chrome.storage.local.get(Config.DEBUG.STORAGE_KEY).then(result => {
        logger.debugEnabled = result[Config.DEBUG.STORAGE_KEY] || Config.DEBUG.ENABLED
    }).catch(() => {
        logger.debugEnabled = Config.DEBUG.ENABLED
    })
}
