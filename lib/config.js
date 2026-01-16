// 配置常量
const Config = {
    // WebRTC 策略选项
    WEBRTC_POLICIES: {
        default: '默认（可能泄露 IP）',
        disable_non_proxied_udp: '禁用非代理 UDP（推荐）',
        public_and_private_interfaces: '仅使用公共接口',
        public_interface_only: '仅使用公共接口（严格）'
    },

    // 测试页面
    TEST_PAGES: {
        webrtc: 'https://webbrowsertools.com/test-webrtc-leak/',
        fingerprint: 'https://browserleaks.com/canvas',
        ip: 'https://ipleak.net/'
    },

    // 日志配置
    DEBUG: {
        ENABLED: false, // 是否启用调试日志
        STORAGE_KEY: 'fingerprint_guard_debug' // 存储键名
    }
}
