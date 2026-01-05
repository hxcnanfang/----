# 小程序网络请求完整代码汇总

**日期**：2026年1月3日  
**项目**：金路生活 - 微信小程序  
**用途**：快速定位网络请求问题

---

## 📁 文件清单

| 文件路径 | 用途 | 状态 |
|---------|------|------|
| `utils/request.js` | HTTP 请求封装 | ✅ 已配置 |
| `pages/home/home.js` | 首页逻辑 - loadHomepage() | ✅ 已配置 |
| `project.config.json` | 小程序配置文件 | 📋 待查看 |

---

## 🔗 核心代码 1：请求工具（utils/request.js）

**文件**：`utils/request.js`  
**关键代码**：第 1-29 行

```javascript
// 统一请求封装 - 微信小程序版本

// 🔥 重要：小程序开发工具无法访问 localhost
// 需要使用局域网 IP 或完整 URL
// 方案 1：使用 /api 走小程序代理（需要配置代理）
// 方案 2：使用完整 URL http://192.168.x.xxx:3000（推荐开发阶段）
// 
// 开发阶段：改为你电脑的局域网 IP，比如 http://192.168.1.100:3000
// 生产阶段：改为后端服务器的真实地址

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
```

### ⚙️ 配置说明

| 配置项 | 当前值 | 说明 |
|-------|-------|------|
| **BASE_URL** | `http://192.168.1.100:3000/api` | 后端 API 基础地址（**需要改成你的IP**） |
| **协议** | `http://` | 开发用 HTTP（生产改 HTTPS） |
| **IP** | `192.168.1.100` | **请替换为你电脑的局域网 IP** |
| **端口** | `3000` | 后端 Mock 服务端口 |
| **路径** | `/api` | API 前缀 |

### 🔍 请求流程

```javascript
export function get(url, data = {}) {
  return request({ url, method: 'GET', data })
}

// 调用示例：
// get('/homepage/focus/list')
// ↓
// 完整 URL：http://192.168.1.100:3000/api/homepage/focus/list
```

### 📡 请求头设置

```javascript
header: {
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${token}`,  // 自动携带 token
  ...header,
}
```

### ✅ 成功响应处理

```javascript
success: (res) => {
  console.log(`[Request] ✅ ${method} ${fullUrl}`, res.data)
  if (res.statusCode >= 200 && res.statusCode < 300) {
    resolve(res.data)
  }
}
```

### ❌ 错误处理

```javascript
fail: (err) => {
  console.error('[Request] ❌ 网络错误', fullUrl, err)
  console.error('[Request] 💡 提示：如果无法连接，请检查：')
  console.error('  1. BASE_URL 是否正确（应该是 http://你的局域网IP:3000/api）')
  console.error('  2. 后端 Mock 服务是否启动')
  console.error('  3. 防火墙是否阻止了连接')
  console.error('  4. 小程序开发工具是否配置了代理')
  reject(err)
}
```

---

## 🎯 核心代码 2：首页请求（pages/home/home.js）

**文件**：`pages/home/home.js`  
**函数**：`loadHomepage()`  
**行号**：318-395 行

```javascript
// ==================== 核心：加载首页数据 + 模块过滤排序 ====================
async loadHomepage() {
  this.setData({ loading: true })
  wx.showNavigationBarLoading()

  try {
    // 🔥 关键步骤 1：发起 GET 请求到 Mock 接口
    const res = await get('/homepage/focus/list')
    const focusData = res?.data || []
    
    console.log('[首页] Mock 接口原始数据', focusData)

    // 🔥 关键步骤 2：前端数据转换（Mock 格式 → 内部格式）
    const homepageData = {
      structure: [
        {
          id: '1',
          block_key: 'banner',
          enabled: true,
          sort: 1,
          // 不设置 start_time/end_time，表示永久生效
          // 不设置 user_group，表示所有用户可见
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

    // 🔥 关键步骤 3：构建渲染队列（时间 + 人群过滤 + Sort排序）
    const renderList = buildHomepageRenderList(homepageData, this.data.currentUserGroup)
    
    console.log('[首页] 渲染队列', renderList)

    // 🔥 关键步骤 4：应用渲染队列到页面
    this.applyRenderList(renderList)

    // 🔥 关键步骤 5：更新页面数据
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

### 📊 关键步骤拆解

| 步骤 | 代码 | 说明 |
|------|------|------|
| **1. 请求数据** | `await get('/homepage/focus/list')` | 发起 GET 请求 |
| **2. 解析响应** | `res?.data` | 获取数组数据 |
| **3. 前端转换** | `.filter().map()` | 将 Mock 格式转换为内部格式 |
| **4. 构建队列** | `buildHomepageRenderList()` | 过滤 + 排序 + 映射 |
| **5. 应用页面** | `applyRenderList()` | 绑定数据到 `this.data` |
| **6. 更新视图** | `this.setData()` | 触发 WXML 重新渲染 |

### 🔄 数据转换示意

```
Mock 接口返回
│
├─ { id: '1', type: 'banner', enabled: true, title: '新年特惠', image_url: '...', route: 'products' }
├─ { id: '2', type: 'banner', enabled: true, title: '精选商品', image_url: '...', route: 'store' }
└─ { id: '3', type: 'banner', enabled: false, title: '已下线', image_url: '...', route: 'products' }
   │
   └─ filter(i => i.type === 'banner' && i.enabled)
      │
      └─ ✅ { id: '1', type: 'banner', enabled: true, ... }
      └─ ✅ { id: '2', type: 'banner', enabled: true, ... }
      └─ ❌ { id: '3', type: 'banner', enabled: false, ... } （被过滤掉）
         │
         └─ map() 字段重命名
            │
            └─ { id: '1', imageUrl: '...', text: '新年特惠', route: 'products' }
               { id: '2', imageUrl: '...', text: '精选商品', route: 'store' }
```

### 📥 响应数据格式

**Mock 接口返回**：
```json
{
  "code": 0,
  "message": "success",
  "data": [
    {
      "id": "1",
      "type": "banner",
      "enabled": true,
      "title": "新年特惠活动",
      "image_url": "https://example.com/banner1.jpg",
      "route": "products"
    },
    {
      "id": "2",
      "type": "banner",
      "enabled": true,
      "title": "精选商品推荐",
      "image_url": "https://example.com/banner2.jpg",
      "route": "store"
    }
  ]
}
```

---

## 🧪 调试步骤

### 1️⃣ 查看 BASE_URL 配置

在小程序 Console 中执行：

```javascript
import { getBaseURL } from '../../utils/request'
console.log('当前 BASE_URL:', getBaseURL())
```

**预期输出**：
```
当前 BASE_URL: http://192.168.1.100:3000/api
```

### 2️⃣ 手动测试请求

在小程序 Console 中执行：

```javascript
import { get } from '../../utils/request'

get('/homepage/focus/list')
  .then(res => {
    console.log('✅ 请求成功！', res)
  })
  .catch(err => {
    console.error('❌ 请求失败', err)
  })
```

**预期输出（成功）**：
```
[Request] GET http://192.168.1.100:3000/api/homepage/focus/list
[Request] ✅ GET http://192.168.1.100:3000/api/homepage/focus/list [...]
✅ 请求成功！ [...]
```

**预期输出（失败）**：
```
[Request] ❌ 网络错误 http://192.168.1.100:3000/api/homepage/focus/list
[Request] 💡 提示：如果无法连接，请检查：
  1. BASE_URL 是否正确...
  2. 后端 Mock 服务是否启动...
  3. 防火墙是否阻止了连接...
❌ 请求失败
```

### 3️⃣ 手动刷新首页

在小程序 Console 中执行：

```javascript
getCurrentPages()[0].forceReload()
```

观察日志中是否有：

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

## ⚡ 快速修改清单

### 修改 1：设置你的局域网 IP

**文件**：`utils/request.js`  
**第 12 行**：

```javascript
// ❌ 错误（这是示例 IP）
let BASE_URL = 'http://192.168.1.100:3000/api'

// ✅ 正确（改成你的 IP）
let BASE_URL = 'http://192.168.x.xxx:3000/api'
```

如何查询你的 IP：

```powershell
# Windows
ipconfig

# 找到 "IPv4 地址"，比如 192.168.1.50
```

### 修改 2：切换环境

**开发环境**（局域网 IP）：
```javascript
let BASE_URL = 'http://192.168.1.50:3000/api'
```

**测试环境**（测试服务器）：
```javascript
let BASE_URL = 'http://192.168.1.200:3000/api'
```

**生产环境**（真实服务器）：
```javascript
let BASE_URL = 'https://api.yourcompany.com/api'
```

### 修改 3：动态切换 BASE_URL

在任何地方调用：

```javascript
import { setBaseURL } from '../../utils/request'

// 切换到本地开发
setBaseURL('http://192.168.1.50:3000/api')

// 之后的请求都会用新的 BASE_URL
```

---

## 📋 小程序开发工具配置

### 推荐设置

在 **微信开发者工具** → **设置** 中配置：

| 设置项 | 推荐值 | 说明 |
|-------|-------|------|
| **不校验合法域名** | ✅ 勾选 | 开发环境允许请求局域网 IP |
| **不校验 TLS 版本及 HTTPS** | ✅ 勾选 | 开发环境允许 HTTP |
| **编译时自动打开开发者工具** | ✅ 勾选 | 自动打开 Console |
| **启用本地调试** | ✅ 勾选 | 允许 Console 输入命令 |

### project.config.json 配置

```json
{
  "miniprogramRoot": "./",
  "projectname": "金路生活",
  "setting": {
    "urlCheck": false,
    "es6": true,
    "postcss": true,
    "checkSiteMap": true,
    "babelSetting": {
      "ignore": [],
      "disablePlugins": [],
      "outputPath": ""
    },
    "bundle": false,
    "lazyloadPlaceholderEnable": false,
    "preloadBackgroundData": false,
    "autoAudits": false,
    "checkInvalidEsmSyntax": true,
    "checkConvertEsModule": true,
    "showShadowRootInWxmlPanel": true,
    "disableUseStrict": false
  },
  "compileType": "miniprogram",
  "libVersion": "2.19.4",
  "appid": "wx......",
  "projectname": "金路生活",
  "condition": {},
  "editorSetting": {
    "tabIndent": "insertSpaces",
    "tabSize": 2
  }
}
```

关键设置：
- `"urlCheck": false` - 不校验域名（允许请求局域网）
- `"es6": true` - 启用 ES6

---

## 🆘 问题排查表

| 问题 | 症状 | 排查步骤 |
|------|------|---------|
| **BASE_URL 错误** | 网络错误或 404 | 检查 `utils/request.js` 第 12 行 |
| **后端服务未启动** | 连接拒绝 (refused) | 检查 `npm start` 是否成功 |
| **防火墙阻止** | 连接超时 (timeout) | 允许 3000 端口通过防火墙 |
| **跨域错误** | CORS 错误 | 后端添加 CORS 中间件 |
| **小程序配置错误** | 请求被拦截 | 勾选"不校验合法域名" |
| **请求头错误** | 401 Unauthorized | 检查 token 是否正确 |

---

## ✅ 验证清单

部署前必须检查：

- [ ] ✅ 修改 `utils/request.js` BASE_URL 为你的局域网 IP
- [ ] ✅ 后端 Mock 服务启动：`npm start`
- [ ] ✅ 在浏览器中可访问：`http://你的IP:3000/api/homepage/focus/list`
- [ ] ✅ 微信开发工具勾选"不校验合法域名"
- [ ] ✅ 防火墙允许 3000 端口
- [ ] ✅ 小程序 Console 显示请求日志 `[Request] ✅`
- [ ] ✅ 首页能看到轮播图数据
- [ ] ✅ 数据过滤和排序正确

---

## 📞 完整工作流程

```
1. 用户打开小程序首页
   ↓
2. 页面 onLoad → initUserGroup() → loadHomepage()
   ↓
3. loadHomepage() 发起 GET /api/homepage/focus/list
   ↓
4. 完整 URL：http://192.168.1.50:3000/api/homepage/focus/list
   ↓
5. 后端 Mock 服务响应数据（数组）
   ↓
6. 前端 filter + map 转换数据
   ↓
7. buildHomepageRenderList() 过滤排序
   ↓
8. applyRenderList() 绑定到 this.data
   ↓
9. this.setData() 触发 WXML 重新渲染
   ↓
10. 页面显示轮播图
```

---

**文档日期**：2026年1月3日  
**相关文件**：
- [utils/request.js](../utils/request.js)
- [pages/home/home.js](../pages/home/home.js)
- [docs/network-config-guide.md](../docs/network-config-guide.md)
