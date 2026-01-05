# 小程序网络请求 - 完整配置和代码清单

**项目名**：金路生活  
**小程序 AppID**：`wx51d17afd5fd46be0`  
**日期**：2026年1月3日

---

## 📦 所有关键文件清单

| 文件路径 | 类型 | 当前状态 | 说明 |
|---------|------|--------|------|
| `utils/request.js` | JS | ✅ 已配置 | HTTP 请求封装 |
| `pages/home/home.js` | JS | ✅ 已配置 | 首页逻辑（loadHomepage） |
| `project.config.json` | JSON | ✅ 已配置 | 小程序全局配置 |
| `docs/network-config-guide.md` | Markdown | ✅ 已创建 | 网络配置详细指南 |
| `docs/request-code-summary.md` | Markdown | ✅ 已创建 | 代码汇总和调试步骤 |
| `docs/homepage-request-code.md` | Markdown | ✅ 已创建 | Mock 接口集成文档 |

---

## 🔗 文件 1：HTTP 请求封装

### 文件位置：`utils/request.js`

**完整代码**：

```javascript
// 统一请求封装 - 微信小程序版本
// 自动携带 token 和统一错误处理

// 🔥 重要：小程序开发工具无法访问 localhost
// 需要使用局域网 IP 或完整 URL

// let BASE_URL = '/api' // 方案1：走小程序代理
let BASE_URL = 'http://192.168.1.100:3000/api' // 方案2：直连局域网 IP（开发用，请改为你的IP）

// 🔧 动态设置 BASE_URL 的方法（用于开发/测试切换）
export function setBaseURL(url) {
  BASE_URL = url
  console.log('[Request] BASE_URL 已更新为:', BASE_URL)
}

// 🔧 获取当前 BASE_URL
export function getBaseURL() {
  return BASE_URL
}

const DEFAULT_TOKEN = 'mock-token'

function getToken() {
  try {
    return wx.getStorageSync('token') || DEFAULT_TOKEN
  } catch (e) {
    console.warn('[Request] 获取 token 失败，使用默认值', e)
    return DEFAULT_TOKEN
  }
}

export function request(options = {}) {
  const {
    url = '',
    method = 'GET',
    data = {},
    header = {},
  } = options

  const token = getToken()
  const fullUrl = url.startsWith('http') ? url : `${BASE_URL}${url}`

  console.log(`[Request] ${method} ${fullUrl}`)

  return new Promise((resolve, reject) => {
    wx.request({
      url: fullUrl,
      method,
      data,
      header: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        ...header,
      },
      success: (res) => {
        console.log(`[Request] ✅ ${method} ${fullUrl}`, res.data)
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(res.data)
        } else {
          console.error('[Request] ❌ 请求失败', fullUrl, res)
          reject(new Error(`请求失败: ${res.statusCode}`))
        }
      },
      fail: (err) => {
        console.error('[Request] ❌ 网络错误', fullUrl, err)
        console.error('[Request] 💡 提示：如果无法连接，请检查：')
        console.error('  1. BASE_URL 是否正确（应该是 http://你的局域网IP:3000/api）')
        console.error('  2. 后端 Mock 服务是否启动')
        console.error('  3. 防火墙是否阻止了连接')
        console.error('  4. 小程序开发工具是否配置了代理')
        reject(err)
      },
    })
  })
}

export function get(url, data = {}) {
  return request({ url, method: 'GET', data })
}

export function post(url, data = {}) {
  return request({ url, method: 'POST', data })
}

export function put(url, data = {}) {
  return request({ url, method: 'PUT', data })
}

export function del(url, data = {}) {
  return request({ url, method: 'DELETE', data })
}

export function setToken(token) {
  try {
    wx.setStorageSync('token', token)
  } catch (e) {
    console.error('[Request] 设置 token 失败', e)
  }
}

export function clearToken() {
  try {
    wx.removeStorageSync('token')
  } catch (e) {
    console.error('[Request] 清除 token 失败', e)
  }
}

export default {
  request,
  get,
  post,
  put,
  del,
  setToken,
  clearToken,
}
```

### ⚙️ 关键配置

| 配置 | 当前值 | 含义 |
|------|-------|------|
| **BASE_URL** | `http://192.168.1.100:3000/api` | **需要改成你的IP** |
| **协议** | `http://` | 开发环境 HTTP（生产改 HTTPS） |
| **Host** | `192.168.1.100` | 你电脑的局域网 IP |
| **Port** | `3000` | 后端 Mock 服务端口 |
| **Path** | `/api` | API 路径前缀 |

---

## 🎯 文件 2：首页请求逻辑

### 文件位置：`pages/home/home.js`

**关键函数**：`loadHomepage()` - 第 318-395 行

```javascript
async loadHomepage() {
  this.setData({ loading: true })
  wx.showNavigationBarLoading()

  try {
    // 🔥 步骤 1：发起请求到 Mock 接口
    const res = await get('/homepage/focus/list')
    const focusData = res?.data || []
    
    console.log('[首页] Mock 接口原始数据', focusData)

    // 🔥 步骤 2：前端数据转换
    const homepageData = {
      structure: [
        {
          id: '1',
          block_key: 'banner',
          enabled: true,
          sort: 1,
        }
      ],
      banner: focusData
        .filter(i => i.type === 'banner' && i.enabled)
        .map(i => ({
          id: i.id,
          imageUrl: i.image_url,
          text: i.title,
          route: i.route
        })),
      kong: [],
      ai: {},
      bento: {},
      notice: [],
      feed: {}
    }
    
    console.log('[首页] 转换后的数据', homepageData)

    // 🔥 步骤 3：构建渲染队列（过滤 + 排序）
    const renderList = buildHomepageRenderList(homepageData, this.data.currentUserGroup)
    
    console.log('[首页] 渲染队列', renderList)

    // 🔥 步骤 4：应用渲染队列到页面
    this.applyRenderList(renderList)

    // 🔥 步骤 5：更新页面数据
    this.setData({
      renderList,
      hasData: true,
      loading: false
    })
  } catch (err) {
    console.error('[首页] 获取数据失败', err)
    this.applyFallbackConfig()
    wx.showToast({ title: '网络开小差，已使用默认配置', icon: 'none' })
    this.setData({ loading: false })
  } finally {
    wx.hideNavigationBarLoading()
    wx.stopPullDownRefresh()
  }
}
```

### 📊 请求-转换-渲染流程

```
Mock 接口响应
├─ { id: '1', type: 'banner', enabled: true, title: '新年特惠', image_url: '...', route: 'products' }
├─ { id: '2', type: 'banner', enabled: true, title: '精选商品', image_url: '...', route: 'store' }
└─ { id: '3', type: 'banner', enabled: false, title: '已下线', image_url: '...', route: 'products' }
   ↓
filter(i => i.type === 'banner' && i.enabled)  // 过滤
   ↓
map(i => ({ imageUrl: i.image_url, text: i.title, ... }))  // 转换字段名
   ↓
[
  { id: '1', imageUrl: '...', text: '新年特惠', route: 'products' },
  { id: '2', imageUrl: '...', text: '精选商品', route: 'store' }
]
   ↓
this.setData({ banners: ... })  // 绑定到页面
   ↓
WXML 显示轮播图
```

---

## ⚙️ 文件 3：小程序全局配置

### 文件位置：`project.config.json`

**完整代码**：

```json
{
  "setting": {
    "es6": true,
    "postcss": true,
    "minified": true,
    "uglifyFileName": false,
    "enhance": true,
    "packNpmRelationList": [],
    "babelSetting": {
      "ignore": [],
      "disablePlugins": [],
      "outputPath": ""
    },
    "useCompilerPlugins": false,
    "minifyWXML": true
  },
  "compileType": "miniprogram",
  "simulatorPluginLibVersion": {},
  "packOptions": {
    "ignore": [],
    "include": []
  },
  "appid": "wx51d17afd5fd46be0",
  "editorSetting": {}
}
```

### 🔧 推荐补充配置

建议在 `setting` 中添加：

```json
{
  "setting": {
    "urlCheck": false,  // ← 很重要：不校验域名（允许请求局域网）
    "es6": true,
    "postcss": true,
    "checkSiteMap": true,
    "lazyloadPlaceholderEnable": false,
    "preloadBackgroundData": false,
    "autoAudits": false,
    "checkInvalidEsmSyntax": true,
    "checkConvertEsModule": true,
    "showShadowRootInWxmlPanel": true,
    "disableUseStrict": false
  }
}
```

关键配置说明：

| 配置项 | 推荐值 | 说明 |
|-------|-------|------|
| `urlCheck` | `false` | 不校验域名，允许请求本地 IP |
| `es6` | `true` | 启用 ES6 语法支持 |
| `postcss` | `true` | 启用 PostCSS |

---

## 🧪 调试步骤

### 1️⃣ 检查 BASE_URL

在小程序 Console 中执行：

```javascript
import { getBaseURL } from '../../utils/request'
console.log('BASE_URL:', getBaseURL())
```

**预期输出**：
```
BASE_URL: http://192.168.1.100:3000/api
```

### 2️⃣ 手动发起请求

```javascript
import { get } from '../../utils/request'

get('/homepage/focus/list')
  .then(res => console.log('✅ 成功:', res))
  .catch(err => console.error('❌ 失败:', err))
```

**成功的日志**：
```
[Request] GET http://192.168.1.100:3000/api/homepage/focus/list
[Request] ✅ GET http://192.168.1.100:3000/api/homepage/focus/list [...]
✅ 成功: [...]
```

**失败的日志**：
```
[Request] ❌ 网络错误
[Request] 💡 提示：
  1. BASE_URL 是否正确...
  2. 后端 Mock 服务是否启动...
❌ 失败
```

### 3️⃣ 刷新首页查看日志

在小程序 Console：

```javascript
getCurrentPages()[0].forceReload()
```

观察完整日志链：

```
[Request] GET http://192.168.1.100:3000/api/homepage/focus/list
[首页] Mock 接口原始数据 [...]
[首页] 转换后的数据 {...}
[首页] 渲染队列 [...]
```

### 4️⃣ 查看页面数据绑定

```javascript
const page = getCurrentPages()[0]
console.log('banners:', page.data.banners)
console.log('renderList:', page.data.renderList)
```

---

## 📋 修改清单

### 必须修改：BASE_URL

**文件**：`utils/request.js` 第 12 行

```javascript
// 查询你的 IP
ipconfig  // Windows 命令

// 找到 "IPv4 地址"，比如 192.168.1.50

// 修改这一行
let BASE_URL = 'http://192.168.1.50:3000/api'  // 替换 IP
```

### 可选修改：project.config.json

添加 `urlCheck: false` 到 `setting`：

```json
{
  "setting": {
    "urlCheck": false,  // ← 添加这一行
    "es6": true,
    ...
  }
}
```

---

## ✅ 验证清单

- [ ] ✅ 修改了 `utils/request.js` BASE_URL（改成你的 IP）
- [ ] ✅ 后端 Mock 服务启动：`npm start`
- [ ] ✅ 可在浏览器访问：`http://你的IP:3000/api/homepage/focus/list`
- [ ] ✅ 在小程序 Console 看到 `[Request] ✅` 日志
- [ ] ✅ 首页显示轮播图数据
- [ ] ✅ 防火墙允许 3000 端口
- [ ] ✅ 小程序开发工具勾选"不校验合法域名"

---

## 🚀 快速启动

```bash
# 1. 查询 IP
ipconfig

# 2. 修改 utils/request.js BASE_URL（改成你的 IP）

# 3. 启动后端 Mock 服务
npm start

# 4. 打开微信开发者工具
# → 设置 → 不校验合法域名 → 勾选

# 5. 刷新小程序首页
# → 查看 Console 日志
# → 确保看到 [Request] ✅
```

---

## 📞 相关文档

- [完整网络配置指南](./network-config-guide.md)
- [代码调试汇总](./request-code-summary.md)
- [Mock 接口集成指南](./homepage-request-code.md)
- [首页动态渲染架构](./homepage-dynamic-rendering.md)

---

**文档生成时间**：2026年1月3日  
**小程序 AppID**：`wx51d17afd5fd46be0`
