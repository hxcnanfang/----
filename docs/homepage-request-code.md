# 小程序首页数据获取代码清单

**文件位置**：`e:\金路生活\pages\home\home.js`  
**请求接口**：`GET /api/homepage/focus/list` *(Mock 接口)*  
**核心函数**：`loadHomepage()`  
**更新日期**：2026年1月3日

---

## 📝 核心代码 1：请求接口 + 数据转换

**文件**：[pages/home/home.js](./pages/home/home.js#L338-L395)  
**行号**：338-395 行

```javascript
// ==================== 核心：加载首页数据 + 模块过滤排序 ====================
async loadHomepage() {
  this.setData({ loading: true })
  wx.showNavigationBarLoading()

  try {
    // 🔥 调用 Mock 接口获取轮播图数据
    const res = await get('/homepage/focus/list')
    const focusData = res?.data || []
    
    console.log('[首页] Mock 接口原始数据', focusData)

    // 🔥 前端数据转换：将 Mock 数据转换为统一格式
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

    // 构建渲染队列（时间 + 人群过滤 + Sort排序）
    const renderList = buildHomepageRenderList(homepageData, this.data.currentUserGroup)
    
    console.log('[首页] 渲染队列', renderList)

    // 应用渲染队列到页面
    this.applyRenderList(renderList)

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

### 关键点解析

| 步骤 | 代码 | 说明 |
|------|------|------|
| **1. 发起请求** | `await get('/homepage/focus/list')` | 调用 Mock 接口 |
| **2. 获取原始数据** | `focusData = res?.data` | 解析响应数据（数组格式） |
| **3. 前端数据转换** | filter + map | 将 Mock 数据转换为统一格式 |
| **4. 构建渲染队列** | `buildHomepageRenderList()` | 根据时间/人群过滤 + 按 sort 排序 |
| **5. 绑定页面** | `this.applyRenderList()` | 将模块数据绑定到 this.data |
| **6. 更新视图** | `this.setData()` | 触发页面重新渲染 |

---

## 📊 Mock 接口返回数据格式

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
    },
    {
      "id": "3",
      "type": "banner",
      "enabled": false,
      "title": "已下线的轮播图",
      "image_url": "https://example.com/banner3.jpg",
      "route": "products"
    }
  ]
}
```

### 字段说明

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | String | 轮播图 ID |
| `type` | String | 模块类型，必须是 `banner` |
| `enabled` | Boolean | 是否启用（false 时不显示） |
| `title` | String | 轮播图文案 |
| `image_url` | String | 轮播图图片 URL |
| `route` | String | 点击跳转路由 |

---

## 🔄 前端数据转换流程

### 转换前（Mock 数据）
```javascript
[
  { id: '1', type: 'banner', enabled: true, title: '新年特惠', image_url: '...', route: 'products' },
  { id: '2', type: 'banner', enabled: true, title: '精选商品', image_url: '...', route: 'store' },
  { id: '3', type: 'banner', enabled: false, title: '已下线', image_url: '...', route: 'products' }
]
```

### 转换后（统一格式）
```javascript
{
  banner: [
    { id: '1', imageUrl: '...', text: '新年特惠', route: 'products' },
    { id: '2', imageUrl: '...', text: '精选商品', route: 'store' }
    // ↑ enabled=false 的被过滤掉了
  ]
}
```

### 转换代码解析
```javascript
banner: focusData
  .filter(i => i.type === 'banner' && i.enabled)  // ← 过滤：只保留 type=banner 且 enabled=true
  .map(i => ({                                     // ← 映射：将字段重命名
    id: i.id,
    imageUrl: i.image_url,  // ← image_url → imageUrl
    text: i.title,          // ← title → text
    route: i.route
  }))
```

---

## 📝 核心代码 2：数据绑定（setData）

**文件**：[pages/home/home.js](./pages/home/home.js#L398-L458)  
**行号**：398-458 行

```javascript
// ==================== 应用渲染队列到页面数据 ====================
applyRenderList(renderList) {
  // 🔥 配置化系统铁律：先清空，再注入（避免幽灵模块）
  this.setData({
    banners: [],                              // 清空 Banner 轮播
    kongItems: [],                            // 清空金刚区
    aiSceneConfig: this.data.defaultAiConfig, // 清空 AI 推荐
    bentoMain: {},                            // 清空磁贴主卡
    bentoSection: [],                         // 清空磁贴副卡
    videoThumbnail: '',                       // 清空视频缩略图
    noticeList: [],                           // 清空通知列表
    noticeText: '暂无通知',                   // 清空通知文本
    feedData: {},                             // 清空 Feed 数据
    feedItems: []                             // 清空 Feed 项
  })

  // 再应用 renderList 中的模块
  renderList.forEach(item => {
    switch (item.type) {
      case 'banner':
        this.setData({ banners: item.data })
        break
      // ... 其他模块类型
    }
  })
}
```

---

## 📡 请求工具方法

**文件**：[utils/request.js](./utils/request.js#L64-L70)  
**行号**：64-70 行

```javascript
/**
 * GET 请求快捷方法
 */
export function get(url, data = {}) {
  return request({ url, method: 'GET', data })
}
```

### 完整请求流程

```javascript
// 1. 导入请求方法
import { get } from '../../utils/request'

// 2. 发起 GET 请求
const res = await get('/homepage/focus/list')

// 3. 获取数据
const focusData = res.data  // 数组格式

// 4. 前端转换
const homepageData = {
  banner: focusData.filter(...).map(...)
}

// 5. 构建渲染队列
const renderList = buildHomepageRenderList(homepageData, userGroup)

// 6. 绑定到页面
this.applyRenderList(renderList)

// 7. WXML 中绑定变量
// <swiper wx:for="{{banners}}" ...>
```

---

## 🎯 调用流程图

```
页面加载 (onLoad)
    ↓
初始化用户分组 (initUserGroup)
    ↓
调用 loadHomepage()
    ↓
发起 GET /api/homepage/focus/list 请求（Mock 接口）
    ↓
接收响应数据 (数组格式)
  [
    { id, type, enabled, title, image_url, route },
    ...
  ]
    ↓
前端转换数据（filter + map）
    ↓
生成统一格式
  {
    structure: [...],
    banner: [...],
    kong: [],
    ...
  }
    ↓
执行过滤逻辑 (buildHomepageRenderList)
  ├─ 检查 enabled
  ├─ 检查时间范围 (start_time ~ end_time)
  ├─ 检查用户组 (user_group)
  └─ 按 sort 排序
    ↓
构建 renderList
    ↓
应用到页面 (applyRenderList)
  ├─ 先清空所有数据（避免幽灵模块）
  └─ 再注入 renderList 中的模块
    ↓
页面重新渲染（WXML 绑定 this.data 变量）
```

---

## 🔍 调试方法

### 1. 查看 Mock 接口原始数据
在小程序控制台查看：
```javascript
// 会打印 Mock 接口返回的原始数据
console.log('[首页] Mock 接口原始数据', focusData)
```

**输出示例**：
```
[
  { id: '1', type: 'banner', enabled: true, title: '新年特惠', image_url: '...', route: 'products' },
  { id: '2', type: 'banner', enabled: true, title: '精选商品', image_url: '...', route: 'store' }
]
```

### 2. 查看转换后的数据
```javascript
// 会打印前端转换后的数据
console.log('[首页] 转换后的数据', homepageData)
```

**输出示例**：
```
{
  structure: [...],
  banner: [
    { id: '1', imageUrl: '...', text: '新年特惠', route: 'products' },
    { id: '2', imageUrl: '...', text: '精选商品', route: 'store' }
  ]
}
```

### 3. 查看最终渲染队列
```javascript
// 会打印过滤排序后的渲染队列
console.log('[首页] 渲染队列', renderList)
```

### 4. 在开发者工具中手动刷新
```javascript
// 在 Console 中执行
getCurrentPages()[0].forceReload()
```

### 5. 查看页面绑定的变量
```javascript
// 在 Console 中执行
console.log('当前 banners:', getCurrentPages()[0].data.banners)
```

---

## ✅ 关键检查清单

- [x] 请求接口：`GET /api/homepage/focus/list`（Mock 接口）
- [x] 请求工具：`utils/request.js` 的 `get()` 方法
- [x] 核心函数：`loadHomepage()` 在 338-395 行
- [x] 数据转换：filter + map 将 Mock 数据转换为统一格式
- [x] 数据绑定：`applyRenderList()` 在 398-458 行
- [x] 先清空再注入：避免幽灵模块
- [x] 模块过滤：时间 + 人群 + sort 排序
- [x] 错误处理：网络异常降级方案

---

## 🔗 相关文件

| 文件 | 用途 |
|------|------|
| [pages/home/home.js](./pages/home/home.js) | 首页逻辑 |
| [pages/home/home.wxml](./pages/home/home.wxml) | 首页模板 |
| [pages/home/home.wxss](./pages/home/home.wxss) | 首页样式 |
| [utils/request.js](./utils/request.js) | HTTP 请求封装 |

---

## 📌 版本历史

| 日期 | 变动 |
|------|------|
| 2026-01-03 | 改为调用 `/homepage/focus/list` Mock 接口，前端进行数据转换 |
| 2026-01-03 | 实现模块过滤（时间 + 人群）+ Sort 排序 |
| 2026-01-03 | 添加幽灵模块修复、user_group 语义明确化 |

---

**代码日期**：2026年1月3日

