// User-Agent 注入脚本（在页面上下文中运行）
;(function () {
    'use strict'
    /* global logger */

    let uaString = ''
    let userAgentData = true

    // 方法1: 从 script 标签的 data 属性获取（避免 CSP 问题）
    const script = document.currentScript || document.querySelector('script[data-ua]')
    if (script) {
        uaString = script.getAttribute('data-ua') || ''
        const uaDataAttr = script.getAttribute('data-ua-data')
        if (uaDataAttr !== null) {
            userAgentData = uaDataAttr === 'true'
        }
    }

    // 方法2: 通过 postMessage 接收（更可靠，避免 CSP）
    const messageHandler = (event) => {
        if (event.data && event.data.type === '__FINGERPRINT_GUARD_UA__') {
            uaString = event.data.ua || uaString
            userAgentData = event.data.userAgentData !== undefined ? event.data.userAgentData : userAgentData
            if (uaString) {
                injectUserAgent(uaString, userAgentData)
                window.removeEventListener('message', messageHandler)
            }
        }
    }
    window.addEventListener('message', messageHandler)

    // 如果已经有 UA 数据，立即注入
    if (uaString) {
        injectUserAgent(uaString, userAgentData)
        window.removeEventListener('message', messageHandler)
        return
    }

    // 等待 postMessage（最多 2 秒）
    setTimeout(() => {
        window.removeEventListener('message', messageHandler)
        if (!uaString) {
            logger.info('[Fingerprint Guard] Failed to receive UA data')
        }
    }, 2000)

    function injectUserAgent(ua, supportUserAgentData = true) {
        if (!ua) return

        // 解析 User-Agent
        const parsed = parseUserAgent(ua)

        // 安全地定义 navigator 属性的辅助函数
        const defineNavigatorProperty = (name, value) => {
            try {
                const descriptor = Object.getOwnPropertyDescriptor(navigator, name)
                // 如果属性已存在且可配置，先删除
                if (descriptor && descriptor.configurable) {
                    delete navigator[name]
                }
                // 尝试定义属性
                Object.defineProperty(navigator, name, {
                    get: function () {
                        return value
                    },
                    configurable: true, // 改为可配置，避免冲突
                    enumerable: true
                })
            } catch (e) {
                // 如果定义失败，尝试使用 __defineGetter__（旧方法）
                try {
                    navigator.__defineGetter__(name, function () {
                        return value
                    })
                } catch (e2) {
                    logger.info(`[Fingerprint Guard] Failed to override navigator.${name}:`, e2)
                }
            }
        }

        // 修改 navigator.userAgent
        defineNavigatorProperty('userAgent', ua)

        // 修改 navigator.appVersion
        if (parsed.appVersion) {
            defineNavigatorProperty('appVersion', parsed.appVersion)
        }

        // 修改 navigator.platform
        if (parsed.platform) {
            defineNavigatorProperty('platform', parsed.platform)
        }

        // 修改 navigator.vendor
        if (parsed.vendor !== undefined) {
            defineNavigatorProperty('vendor', parsed.vendor)
        }

        // 修改 navigator.product
        if (parsed.product) {
            defineNavigatorProperty('product', parsed.product)
        }

        // 支持 navigator.userAgentData (Chrome 90+)
        if (supportUserAgentData && typeof navigator.userAgentData !== 'undefined') {
            try {
                const uaData = parseUserAgentData(ua)
                const descriptor = Object.getOwnPropertyDescriptor(navigator, 'userAgentData')
                // 如果属性已存在且可配置，先删除
                if (descriptor && descriptor.configurable) {
                    delete navigator.userAgentData
                }
                Object.defineProperty(navigator, 'userAgentData', {
                    get: function () {
                        return uaData
                    },
                    configurable: true, // 改为可配置
                    enumerable: true
                })
            } catch (e) {
                logger.info('[Fingerprint Guard] Failed to override navigator.userAgentData:', e)
            }
        }

        logger.log('[Fingerprint Guard] User-Agent injected:', ua)
    }

    function parseUserAgent(uaString) {
        const result = {
            userAgent: uaString,
            appVersion: uaString.replace(/^Mozilla\//, '').replace(/^Opera\//, ''),
            platform: '',
            vendor: '',
            product: ''
        }

        const isFF = /Firefox/.test(uaString)
        const isCH = /Chrome/.test(uaString)
        const isSF = /Safari/.test(uaString) && !isCH

        // Platform
        if (/Windows/.test(uaString)) {
            result.platform = 'Win32'
        } else if (/Mac OS X|Macintosh/.test(uaString)) {
            result.platform = 'MacIntel'
        } else if (/Linux/.test(uaString)) {
            result.platform = 'Linux x86_64'
        } else if (/Android/.test(uaString)) {
            result.platform = 'Linux armv81'
        } else if (/iPhone|iPad|iPod/.test(uaString)) {
            result.platform = 'iPhone'
        }

        // Vendor
        if (isSF) {
            result.vendor = 'Apple Computer, Inc.'
        } else if (isFF) {
            result.vendor = ''
        } else {
            result.vendor = 'Google Inc.'
        }

        // Product
        if (/Gecko/.test(uaString)) {
            result.product = 'Gecko'
        } else {
            result.product = 'WebKit'
        }

        return result
    }

    function parseUserAgentData(uaString) {
        // 简单的 User-Agent Data 解析
        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(uaString)
        const chromeMatch = uaString.match(/Chrome\/(\d+)/)
        const version = chromeMatch ? chromeMatch[1] : '120'

        let platform = 'Windows'
        if (/Mac OS X|Macintosh/.test(uaString)) {
            platform = 'macOS'
        } else if (/Linux/.test(uaString)) {
            platform = 'Linux'
        } else if (/Android/.test(uaString)) {
            platform = 'Android'
        }

        return {
            brands: [
                { brand: 'Google Chrome', version: version },
                { brand: 'Chromium', version: version },
                { brand: 'Not=A?Brand', version: '8' }
            ],
            mobile: isMobile,
            platform: platform,
            getHighEntropyValues: function (hints) {
                return Promise.resolve({
                    architecture: 'x86',
                    bitness: '64',
                    model: '',
                    platformVersion: '10.0.0',
                    uaFullVersion: version,
                    fullVersionList: this.brands
                })
            }
        }
    }
})()
