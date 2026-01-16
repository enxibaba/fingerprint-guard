// 媒体设备阻止脚本（在页面上下文中运行）
;(function () {
    'use strict'
    /* global logger */

    // 完全阻止 mediaDevices
    if (typeof navigator.mediaDevices !== 'undefined') {
        try {
            // 尝试删除现有属性（如果可配置）
            const descriptor = Object.getOwnPropertyDescriptor(navigator, 'mediaDevices')
            if (descriptor && descriptor.configurable) {
                delete navigator.mediaDevices
            }
        } catch (e) {
            // 忽略删除错误
        }

        try {
            Object.defineProperty(navigator, 'mediaDevices', {
                get: function () {
                    logger.info('[Fingerprint Guard] navigator.mediaDevices is blocked')
                    return null
                },
                configurable: true, // 改为可配置，避免与其他脚本冲突
                enumerable: true
            })
        } catch (e) {
            // 如果定义失败，尝试直接赋值
            try {
                navigator.mediaDevices = null
            } catch (e2) {
                logger.info('[Fingerprint Guard] Failed to block mediaDevices:', e2)
            }
        }
    }

    // 阻止 getUserMedia（所有变体）
    const blockGetUserMedia = function () {
        logger.info('[Fingerprint Guard] getUserMedia is blocked')
        return Promise.reject(new Error('getUserMedia is disabled by Fingerprint Guard'))
    }

    if (typeof navigator.getUserMedia !== 'undefined') {
        navigator.getUserMedia = blockGetUserMedia
    }
    if (typeof navigator.webkitGetUserMedia !== 'undefined') {
        navigator.webkitGetUserMedia = blockGetUserMedia
    }
    if (typeof navigator.mozGetUserMedia !== 'undefined') {
        navigator.mozGetUserMedia = blockGetUserMedia
    }
    if (typeof navigator.msGetUserMedia !== 'undefined') {
        navigator.msGetUserMedia = blockGetUserMedia
    }

    // 阻止 enumerateDevices
    const originalEnumerateDevices = navigator.mediaDevices?.enumerateDevices
    if (originalEnumerateDevices) {
        Object.defineProperty(navigator, 'mediaDevices', {
            get: function () {
                return {
                    enumerateDevices: function () {
                        logger.info('[Fingerprint Guard] enumerateDevices is blocked')
                        return Promise.resolve([])
                    },
                    getUserMedia: blockGetUserMedia,
                    getSupportedConstraints: function () {
                        return {}
                    }
                }
            },
            configurable: false,
            enumerable: true
        })
    }

    // 阻止 MediaStreamTrack
    if (typeof window.MediaStreamTrack !== 'undefined') {
        window.MediaStreamTrack = undefined
    }

    logger.log('[Fingerprint Guard] Media devices blocking enabled')
})()
