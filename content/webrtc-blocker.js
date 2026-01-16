// WebRTC API 阻止脚本（在页面上下文中运行）
;(function () {
    'use strict'
    /* global logger */

    // 检查是否启用静默模式
    let silentMode = false

    // 方法1: 从 script 标签的 data 属性获取
    const script = document.currentScript || document.querySelector('script[data-silent]')
    if (script) {
        silentMode = script.getAttribute('data-silent') === 'true'
    }

    // 方法2: 通过 postMessage 接收（更可靠）
    const messageHandler = (event) => {
        if (event.data && event.data.type === '__FINGERPRINT_GUARD_SILENT__') {
            silentMode = event.data.silent === true
            window.removeEventListener('message', messageHandler)
        }
    }
    window.addEventListener('message', messageHandler)

    // 等待 postMessage（最多 500ms）
    setTimeout(() => {
        window.removeEventListener('message', messageHandler)
    }, 500)

    // 阻止 RTCPeerConnection
    if (typeof window.RTCPeerConnection !== 'undefined') {
        const OriginalRTCPeerConnection = window.RTCPeerConnection
        window.RTCPeerConnection = function () {
            if (!silentMode) {
                logger.info('[Fingerprint Guard] RTCPeerConnection is blocked')
                throw new Error('RTCPeerConnection is disabled by Fingerprint Guard')
            }
            // 静默模式：返回一个空对象，不抛出错误
            return {
                createOffer: () => Promise.reject(new Error('NotSupportedError')),
                createAnswer: () => Promise.reject(new Error('NotSupportedError')),
                setLocalDescription: () => Promise.resolve(),
                setRemoteDescription: () => Promise.resolve(),
                addTrack: () => {},
                removeTrack: () => {},
                close: () => {},
                getStats: () => Promise.resolve({}),
                addEventListener: () => {},
                removeEventListener: () => {},
                dispatchEvent: () => false
            }
        }
        window.RTCPeerConnection.prototype = OriginalRTCPeerConnection.prototype
    }

    // 阻止 webkitRTCPeerConnection
    if (typeof window.webkitRTCPeerConnection !== 'undefined') {
        const OriginalWebkitRTCPeerConnection = window.webkitRTCPeerConnection
        window.webkitRTCPeerConnection = function () {
            if (!silentMode) {
                logger.info('[Fingerprint Guard] webkitRTCPeerConnection is blocked')
                throw new Error('webkitRTCPeerConnection is disabled by Fingerprint Guard')
            }
            // 静默模式：返回空对象
            return window.RTCPeerConnection ? new window.RTCPeerConnection() : {}
        }
        window.webkitRTCPeerConnection.prototype = OriginalWebkitRTCPeerConnection.prototype
    }

    // 阻止 mozRTCPeerConnection
    if (typeof window.mozRTCPeerConnection !== 'undefined') {
        const OriginalMozRTCPeerConnection = window.mozRTCPeerConnection
        window.mozRTCPeerConnection = function () {
            if (!silentMode) {
                logger.info('[Fingerprint Guard] mozRTCPeerConnection is blocked')
                throw new Error('mozRTCPeerConnection is disabled by Fingerprint Guard')
            }
            // 静默模式：返回空对象
            return window.RTCPeerConnection ? new window.RTCPeerConnection() : {}
        }
        window.mozRTCPeerConnection.prototype = OriginalMozRTCPeerConnection.prototype
    }

    // 阻止 RTCSessionDescription
    if (typeof window.RTCSessionDescription !== 'undefined') {
        window.RTCSessionDescription = undefined
    }
    if (typeof window.webkitRTCSessionDescription !== 'undefined') {
        window.webkitRTCSessionDescription = undefined
    }
    if (typeof window.mozRTCSessionDescription !== 'undefined') {
        window.mozRTCSessionDescription = undefined
    }

    // 阻止 MediaStreamTrack
    if (typeof window.MediaStreamTrack !== 'undefined') {
        window.MediaStreamTrack = undefined
    }
    if (typeof window.webkitMediaStreamTrack !== 'undefined') {
        window.webkitMediaStreamTrack = undefined
    }
    if (typeof window.mozMediaStreamTrack !== 'undefined') {
        window.mozMediaStreamTrack = undefined
    }

    // 阻止 getUserMedia
    if (typeof navigator.getUserMedia !== 'undefined') {
        navigator.getUserMedia = undefined
    }
    if (typeof navigator.webkitGetUserMedia !== 'undefined') {
        navigator.webkitGetUserMedia = undefined
    }
    if (typeof navigator.mozGetUserMedia !== 'undefined') {
        navigator.mozGetUserMedia = undefined
    }

    // 注意：mediaDevices 的阻止由 media-blocker.js 处理
    // 这里只处理 WebRTC 相关的 API，不处理媒体设备 API

    logger.log('[Fingerprint Guard] WebRTC blocking enabled')
})()
