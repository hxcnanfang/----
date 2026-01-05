# 首页动态模块渲染架构

## 📋 核心原理

小程序从 `/api/homepage/data` 获取配置后，根据 **时间**、**用户组** 和 **排序** 动态渲染首页模块。

---

## 🔧 后端数据结构

```json
{
  "structure": [
    {
      "id": "1",
      "block_key": "banner",
      "enabled": true,
      "sort": 1,
      "start_time": "2026-01-01T00:00:00.000Z",
      "end_time": "2026-12-31T23:59:00.000Z",
      "user_group": ["admin", "staff", "guest"]
    },
    {
      "id": "2",
      "block_key": "kong",
      "enabled": true,
      "sort": 2,
      "user_group": ["guest"]
    },
    {
      "id": "3",
      "block_key": "ai",
      "enabled": true,
      "sort": 3
    }
  ],
  "banner": [
    {
      "id": "b1",
      "imageUrl": "https://...",
      "text": "新年特惠",
      "route": "products"
    }
  ],
  "kong": [
    {
      "id": "k1",
      "icon": "🍜",
      "name": "食堂",
      "route": "canteen",
      "color": "#FF6B6B"
    }
  ],
  "ai": {
    "emoji": "☀️",
    "text": "早上好！今日食堂推荐红烧肉套餐",
    "buttonText": "立即查看",
    "gradient": "linear-gradient(135deg, #4FACFE 0%, #00F2FE 100%)",
    "action": "canteen"
  },
  "bento": {
    "main": {
      "imageUrl": "https://...",
      "title": "源头工厂直供",
      "subtitle": "非标定制 | 现货批发"
    },
    "section": [
      {
        "icon": "📢",
        "title": "园区通知",
        "subtitle": "下周一消防演习"
      }
    ]
  },
  "feed": {
    "recommend": [...],
    "mechanical": [...],
    "food": [...]
  }
}
```

### 关键字段说明

| 字段 | 类型 | 说明 |
|------|------|------|
| `structure` | Array | 模块导演表，决定显示哪些模块 |
| `block_key` | String | 模块标识：banner/kong/ai/bento/notice/feed |
| `enabled` | Boolean | 是否启用 |
| `sort` | Number | 排序值（越小越靠前）|
| `start_time` | String | 生效开始时间（ISO 8601） |
| `end_time` | String | 生效结束时间（ISO 8601） |
| `user_group` | Array | 用户组白名单：admin/staff/guest |

---

## 🎯 前端核心逻辑

### 1. 模块生效判断（系统级）

```javascript
function isModuleActive(module, now, userGroup) {
  // 1. 检查是否启用
  if (!module.enabled) return false

  // 2. 时间判断
  if (module.start_time) {
    const start = new Date(module.start_time).getTime()
    if (now < start) return false
  }

  if (module.end_time) {
    const end = new Date(module.end_time).getTime()
    if (now > end) return false
  }

  // 3. 人群判断
  if (
    Array.isArray(module.user_group) &&
    module.user_group.length > 0 &&
    !module.user_group.includes(userGroup)
  ) {
    return false
  }

  return true
}
```

### 2. 过滤 + 排序

```javascript
function buildActiveModules(homepageData, userGroup) {
  const now = Date.now()
  const structure = homepageData.structure || []

  return structure
    .filter((module) => isModuleActive(module, now, userGroup))
    .sort((a, b) => a.sort - b.sort)
}
```

### 3. 模块渲染映射

```javascript
const MODULE_RENDER_MAP = {
  banner: (data) => ({ type: 'banner', data: data.banner }),
  kong: (data) => ({ type: 'kong', data: data.kong }),
  ai: (data) => ({ type: 'ai', data: data.ai }),
  bento: (data) => ({ type: 'bento', data: data.bento }),
  notice: (data) => ({ type: 'notice', data: data.notice }),
  feed: (data) => ({ type: 'feed', data: data.feed })
}
```

### 4. 构建最终渲染队列

```javascript
function buildHomepageRenderList(homepageData, userGroup) {
  const activeModules = buildActiveModules(homepageData, userGroup)

  return activeModules
    .map((module) => {
      const renderer = MODULE_RENDER_MAP[module.block_key]
      if (!renderer) return null

      return {
        block_key: module.block_key,
        ...renderer(homepageData)
      }
    })
    .filter(Boolean)
}
```

最终得到：

```javascript
[
  { type: 'banner', data: [...] },
  { type: 'kong', data: [...] },
  { type: 'ai', data: {...} },
  { type: 'feed', data: {...} }
]
```

---

## 🎨 WXML 动态渲染

```xml
<block wx:for="{{renderList}}" wx:key="block_key">
  <!-- Banner模块 -->
  <swiper wx:if="{{item.type === 'banner'}}" ...>
    <swiper-item wx:for="{{item.data}}" wx:key="id" wx:for-item="banner">
      ...
    </swiper-item>
  </swiper>

  <!-- 金刚区模块 -->
  <view wx:if="{{item.type === 'kong'}}" class="kong-grid">
    <view wx:for="{{item.data}}" wx:key="id" wx:for-item="kong">
      ...
    </view>
  </view>

  <!-- AI推荐模块 -->
  <view wx:if="{{item.type === 'ai'}}" class="ai-recommend">
    ...
  </view>

  <!-- Bento磁贴模块 -->
  <view wx:if="{{item.type === 'bento'}}" class="bento-grid">
    ...
  </view>

  <!-- Feed流模块 -->
  <view wx:if="{{item.type === 'feed'}}" class="feed-section">
    ...
  </view>
</block>
```

---

## 🚀 工作流程

```
1. 小程序启动
   ↓
2. 获取当前用户组（guest/staff/admin）
   ↓
3. 调用 GET /api/homepage/data
   ↓
4. 获取 structure + 各模块数据
   ↓
5. 执行过滤逻辑
   ├─ enabled = true?
   ├─ 当前时间 ∈ [start_time, end_time]?
   └─ 当前用户 ∈ user_group?
   ↓
6. 按 sort 字段排序
   ↓
7. 构建 renderList
   ↓
8. 动态渲染页面
```

---

## 📝 使用示例

### 场景1：新年活动 Banner（限时）

```json
{
  "block_key": "banner",
  "enabled": true,
  "sort": 1,
  "start_time": "2026-01-01T00:00:00.000Z",
  "end_time": "2026-01-07T23:59:59.000Z",
  "user_group": ["admin", "staff", "guest"]
}
```

- ✅ 2026年1月1日-7日显示
- ✅ 所有用户可见
- ✅ 排在第一位

### 场景2：管理员专属入口

```json
{
  "block_key": "kong",
  "enabled": true,
  "sort": 2,
  "user_group": ["admin"]
}
```

- ✅ 仅管理员可见
- ✅ 无时间限制
- ✅ 排在第二位

### 场景3：AI推荐（永久启用）

```json
{
  "block_key": "ai",
  "enabled": true,
  "sort": 3
}
```

- ✅ 所有用户可见
- ✅ 永久显示
- ✅ 排在第三位

---

## 🎯 核心优势

1. **配置化管理**：所有模块由后台控制，无需发版
2. **精准投放**：基于时间和用户组的精准展示
3. **灵活排序**：通过 sort 字段调整模块顺序
4. **解耦架构**：前端只负责渲染，逻辑在后台
5. **易于扩展**：新增模块只需添加映射规则

---

## 🛠️ 调试技巧

### 查看渲染队列

```javascript
console.log('[首页] 渲染队列', renderList)
```

### 查看用户组

```javascript
console.log('[首页] 当前用户分组:', this.data.currentUserGroup)
```

### 模拟不同用户组

```javascript
// 在小程序开发者工具 Console 中执行
getCurrentPages()[0].setData({ currentUserGroup: 'admin' })
getCurrentPages()[0].loadHomepage()
```

---

## 📦 文件清单

- `pages/home/home.js` - 核心逻辑
- `pages/home/home.wxml` - 动态渲染模板
- `pages/home/home.wxss` - 样式（无需修改）
- `utils/request.js` - HTTP请求封装

---

## ✅ 完成状态

- ✅ 模块过滤逻辑（时间 + 人群）
- ✅ 排序功能（sort字段）
- ✅ 动态渲染队列
- ✅ WXML模板适配
- ✅ 用户组管理
- ✅ 降级方案（网络失败时使用默认配置）

---

**架构设计完成日期**：2026年1月3日
