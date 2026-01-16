# Fingerprint Guard - 浏览器指纹保护插件

一个功能强大的浏览器扩展，用于防止 WebRTC IP 泄露、禁用媒体设备访问，增强浏览器指纹伪装。

## 功能特性

### 🛡️ WebRTC 保护

-   防止 WebRTC 泄露真实 IP 地址
-   支持多种 WebRTC IP 处理策略
-   使用 Chrome Privacy API 进行浏览器级控制

### 📹 媒体设备保护

-   阻止网站访问摄像头和麦克风
-   禁用 `getUserMedia` API
-   禁用 `navigator.mediaDevices` API
-   避免权限弹窗干扰

### 🔒 页面级 API 阻止

-   在页面中注入脚本，禁用 WebRTC API
-   阻止 `RTCPeerConnection` 等 WebRTC 相关对象
-   完全阻止媒体设备相关 API

### ⚙️ 灵活配置

-   简洁的 Popup 界面快速控制
-   详细的 Options 页面高级设置
-   支持配置导入/导出
-   一键重置所有设置

## 安装方法

### 从源码安装

1. 下载或克隆此项目
2. 打开 Chrome/Edge 浏览器
3. 访问 `chrome://extensions/` 或 `edge://extensions/`
4. 开启"开发者模式"
5. 点击"加载已解压的扩展程序"
6. 选择项目文件夹

## 使用方法

### 快速控制（Popup）

点击扩展图标打开 Popup 界面：

-   **主开关**：一键启用/禁用所有保护
-   **WebRTC 保护**：防止 IP 泄露
-   **媒体设备保护**：阻止设备访问
-   **页面注入**：在页面中禁用 API

### 高级设置（Options）

右键点击扩展图标 → "选项"，或点击 Popup 中的"高级设置"按钮：

-   **全局设置**：主开关控制
-   **WebRTC 保护**：选择 IP 处理策略
-   **媒体设备保护**：细粒度控制
-   **页面注入**：选择要阻止的 API
-   **测试工具**：测试各种泄露情况
-   **配置管理**：导入/导出/重置配置

## 配置说明

### WebRTC 策略

-   **默认**：使用浏览器默认行为（可能泄露 IP）
-   **禁用非代理 UDP（推荐）**：阻止非代理的 UDP 连接
-   **仅使用公共接口**：只使用公共网络接口
-   **仅使用公共接口（严格）**：最严格的保护模式

### 媒体设备选项

-   **阻止 getUserMedia API**：禁用旧的 `getUserMedia` 方法
-   **阻止 mediaDevices API**：禁用 `navigator.mediaDevices` 对象

### 页面注入选项

-   **阻止 WebRTC API**：在页面中禁用 `RTCPeerConnection` 等
-   **阻止媒体设备 API**：在页面中禁用媒体设备相关 API

## 技术实现

### 架构

-   **Manifest V3**：使用最新的扩展 API
-   **Service Worker**：后台服务处理配置和策略
-   **Content Scripts**：页面注入脚本
-   **Web Accessible Resources**：可注入的阻止脚本

### 保护机制

1. **浏览器级保护**：使用 Chrome Privacy API 控制 WebRTC
2. **页面级保护**：注入脚本禁用页面中的 API
3. **双重防护**：确保即使页面脚本也无法绕过

## 测试工具

插件内置多个测试链接：

-   **WebRTC 泄露测试**：https://webbrowsertools.com/test-webrtc-leak/
-   **浏览器指纹测试**：https://browserleaks.com/canvas
-   **IP 泄露测试**：https://ipleak.net/

## 注意事项

1. **权限要求**：需要 `privacy` 权限来控制 WebRTC
2. **兼容性**：仅支持 Manifest V3 的浏览器（Chrome 88+, Edge 88+）
3. **性能影响**：页面注入脚本对性能影响极小
4. **网站兼容性**：某些依赖 WebRTC 的网站可能无法正常工作

## 配合使用

建议与以下插件配合使用以获得最佳效果：

-   **User-Agent Switcher**：切换 User-Agent 增强指纹伪装
-   **Canvas Fingerprint Defender**：防止 Canvas 指纹识别
-   **Privacy Badger**：阻止跟踪器

## 开发

### 项目结构

```
fingerprint-guard/
├── manifest.json          # 扩展清单
├── background.js          # Service Worker
├── lib/                   # 工具库
│   ├── storage.js        # 存储管理
│   ├── webrtc.js         # WebRTC 控制
│   └── config.js         # 配置常量
├── content/              # 内容脚本
│   ├── inject.js        # 注入器
│   ├── webrtc-blocker.js # WebRTC 阻止脚本
│   └── media-blocker.js  # 媒体设备阻止脚本
├── popup/                # Popup 界面
│   ├── popup.html
│   ├── popup.css
│   └── popup.js
├── options/              # 选项页面
│   ├── options.html
│   ├── options.css
│   └── options.js
└── icons/                # 图标文件
```

## 许可证

MIT License

## 贡献

欢迎提交 Issue 和 Pull Request！

## 更新日志

### v1.0.0

-   初始版本
-   WebRTC IP 泄露防护
-   媒体设备访问阻止
-   页面级 API 禁用
-   完整的配置界面
