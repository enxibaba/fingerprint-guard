// User-Agent 管理
const UserAgentManager = {
    // 更新 User-Agent 规则
    async updateRules(config) {
        if (!config.enabled || !config.userAgent.enabled) {
            // 移除所有规则
            const rules = await chrome.declarativeNetRequest.getDynamicRules()
            const ruleIds = rules.map((r) => r.id)
            if (ruleIds.length > 0) {
                await chrome.declarativeNetRequest.updateDynamicRules({
                    removeRuleIds: ruleIds
                })
            }
            return
        }

        const uaString = config.userAgent.userAgent || navigator.userAgent
        if (!uaString) return

        const rules = []

        // 规则 1: 修改 User-Agent 请求头
        if (config.userAgent.modifyHeaders) {
            rules.push({
                id: 1,
                priority: 1,
                action: {
                    type: 'modifyHeaders',
                    requestHeaders: [
                        {
                            header: 'user-agent',
                            operation: 'set',
                            value: uaString
                        }
                    ]
                },
                condition: {
                    resourceTypes: ['main_frame', 'sub_frame', 'stylesheet', 'script', 'image', 'font', 'xmlhttprequest', 'ping', 'media', 'websocket', 'other']
                }
            })
        }

        // 规则 2: 移除 sec-ch-ua 相关头部（避免冲突）
        if (config.userAgent.modifyHeaders) {
            rules.push({
                id: 2,
                priority: 1,
                action: {
                    type: 'modifyHeaders',
                    requestHeaders: [
                        {
                            header: 'sec-ch-ua',
                            operation: 'remove'
                        },
                        {
                            header: 'sec-ch-ua-platform',
                            operation: 'remove'
                        },
                        {
                            header: 'sec-ch-ua-mobile',
                            operation: 'remove'
                        },
                        {
                            header: 'sec-ch-ua-arch',
                            operation: 'remove'
                        },
                        {
                            header: 'sec-ch-ua-bitness',
                            operation: 'remove'
                        }
                    ]
                },
                condition: {
                    resourceTypes: ['main_frame', 'sub_frame', 'stylesheet', 'script', 'image', 'font', 'xmlhttprequest', 'ping', 'media', 'websocket', 'other']
                }
            })
        }

        // 更新规则
        const existingRules = await chrome.declarativeNetRequest.getDynamicRules()
        const existingIds = existingRules.map((r) => r.id)
        await chrome.declarativeNetRequest.updateDynamicRules({
            removeRuleIds: existingIds,
            addRules: rules
        })
    },

    // 解析 User-Agent 字符串
    parseUserAgent(uaString) {
        if (!uaString) return null

        const result = {
            userAgent: uaString,
            appVersion: uaString.replace(/^Mozilla\//, '').replace(/^Opera\//, ''),
            platform: '',
            vendor: '',
            product: ''
        }

        // 检测浏览器类型
        const isFF = /Firefox/.test(uaString)
        const isCH = /Chrome/.test(uaString)
        const isSF = /Safari/.test(uaString) && !isCH

        // 设置 platform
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

        // 设置 vendor
        if (isSF) {
            result.vendor = 'Apple Computer, Inc.'
        } else if (isFF) {
            result.vendor = ''
        } else {
            result.vendor = 'Google Inc.'
        }

        // 设置 product
        if (/Gecko/.test(uaString)) {
            result.product = 'Gecko'
        } else {
            result.product = 'WebKit'
        }

        return result
    }
}
