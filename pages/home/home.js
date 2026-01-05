// 首页 - 动态模块渲染（时间 + 人群过滤 + Sort排序）
import { get } from '../../utils/request'

// 滚动节流间隔（毫秒）
const SCROLL_THROTTLE_MS = 50

// ==================== 模块映射表 ====================
const MODULE_RENDER_MAP = {
  banner: (data) => ({
    type: 'banner',
    data: data.banner || []
  }),

  kong: (data) => ({
    type: 'kong',
    data: data.kong || []
  }),

  ai: (data) => ({
    type: 'ai',
    data: data.ai || {}
  }),

  bento: (data) => ({
    type: 'bento',
    data: data.bento || {}
  }),

  notice: (data) => ({
    type: 'notice',
    data: data.notice || []
  }),

  feed: (data) => ({
    type: 'feed',
    data: data.feed || {}
  })
}

// ==================== 核心：模块是否生效（系统级判断）====================
function isModuleActive(module, now, userGroup) {
  if (!module.enabled) return false

  // 时间判断
  if (module.start_time) {
    const start = new Date(module.start_time).getTime()
    if (now < start) return false
  }

  if (module.end_time) {
    const end = new Date(module.end_time).getTime()
    if (now > end) return false
  }

  // 人群判断
  // 约定（工业级语义）：
  // - undefined / null => 所有人可见（不限制）
  // - [] => 所有人可见（后台不选 = 不限制）
  // - ['admin', 'staff'] => 仅指定人群可见
  if (Array.isArray(module.user_group) && module.user_group.length > 0) {
    if (!module.user_group.includes(userGroup)) {
      return false
    }
  }

  return true
}

// ==================== 过滤 + 排序 ====================
function buildActiveModules(homepageData, userGroup) {
  const now = Date.now()
  const structure = homepageData.structure || []

  return structure
    .filter((module) => isModuleActive(module, now, userGroup))
    .sort((a, b) => a.sort - b.sort)
}

// ==================== 构建最终渲染队列 ====================
function buildHomepageRenderList(homepageData, userGroup) {
  const activeModules = buildActiveModules(homepageData, userGroup)

  const list = activeModules
    .map((module) => {
      const renderer = MODULE_RENDER_MAP[module.block_key]
      if (!renderer) {
        console.warn(`[首页] 未找到渲染器: ${module.block_key}`)
        // 🔥 Fallback: 返回 unknown 类型，便于调试线上配置
        return {
          block_key: module.block_key,
          type: 'unknown',
          data: {}
        }
      }

      return {
        block_key: module.block_key,
        ...renderer(homepageData)
      }
    })
    .filter(Boolean)

  return list
}

Page({
  data: {
    // 导航栏状态
    navbarWhite: false,
    scrollY: 0,

    // 身份切换
    identityMode: 'neighbor', // neighbor | purchase
    currentUserGroup: 'guest', // 当前用户分组：guest / staff / admin

    // 搜索框跑马灯
    searchText: '搜索：今日红烧肉套餐',
    searchTexts: [
      '搜索：今日红烧肉套餐',
      '搜索：6200轴承现货',
      '搜索：电费充值'
    ],
    searchIndex: 0,

    // 公告滚动文案
    noticeMessages: [
      '购物温馨提示：人工客服在线时间 9:30-21:00',
      '配送提醒：下单后最快 30 分钟送达，满 99 包邮',
      '安全提示：请防范钓鱼链接，不要透露验证码'
    ],

    // 核心产品瀑布流示例数据
    productList: [
      { id: 'p1', name: '数控立式加工中心 VMC850', image: 'https://picsum.photos/seed/vmc850/560/420', stock: 18 },
      { id: 'p2', name: '高精度滚珠丝杆 SFU1605', image: 'https://picsum.photos/seed/screw/560/420', stock: 6 },
      { id: 'p3', name: '工业协作机械臂 CR5', image: 'https://picsum.photos/seed/arm/560/420', stock: 2 },
      { id: 'p4', name: '智能仓储AGV小车', image: 'https://picsum.photos/seed/agv/560/420', stock: 0 },
      { id: 'p5', name: '三合一伺服驱动器', image: 'https://picsum.photos/seed/driver/560/420', stock: 12 },
      { id: 'p6', name: '高速轴承 6205ZZ', image: 'https://picsum.photos/seed/bearing/560/420', stock: 28 }
    ],

    // 企业动态数据列表（改为可访问的远程示例图，避免本地资源 500）
    newsList: [
      { id: 1, tag: '活动', typeClass: 'activity', title: '第一车间技能比武大赛圆满结束', date: '刚刚', image: 'https://picsum.photos/seed/newswarm1/750/420' },
      { id: 2, tag: '关怀', typeClass: 'activity', title: '冬日送温暖：职工食堂今日免费提供姜茶', date: '1小时前', image: 'https://picsum.photos/seed/newswarm2/750/420' },
      { id: 3, tag: '喜讯', typeClass: 'news', title: '我司荣获2026年度省级技术创新奖', date: '昨天', image: 'https://picsum.photos/seed/newswarm3/750/420' },
      { id: 4, tag: '日常', typeClass: 'activity', title: '记录奋斗者：夜幕下的维修班组', date: '1月5日', image: 'https://picsum.photos/seed/newswarm4/750/420' },
      { id: 5, tag: '通知', typeClass: 'news', title: '关于春节期间放假安排的通知', date: '1月2日', image: 'https://picsum.photos/seed/newswarm5/750/420' },
      { id: 6, tag: '培训', typeClass: 'news', title: '安全生产重于泰山，全员消防演练', date: '12月28日', image: 'https://picsum.photos/seed/newswarm6/750/420' }
    ],
    newsListRoute: '/pages/news/news',

    // 轮播图背景跟随（沉浸式场景切换，双层交替）
    layerAImage: '',
    layerBImage: '',
    showLayer: 'a',
    bannerIndex: 0,
    currentBannerImg: '',
    searchBtnColor: '#d6a874',

    // 动态渲染队列（核心数据）
    renderList: [],

    // 兼容旧版数据结构
    banners: [],
    bannerPaused: false,
    kongItems: [],
    pressedItem: -1,
    aiSceneConfig: {},
    defaultAiConfig: {
      emoji: '☀️',
      text: '欢迎来到金路生活',
      buttonText: '立即查看',
      gradient: 'linear-gradient(135deg, #4FACFE 0%, #00F2FE 100%)',
      action: 'canteen'
    },
    videoThumbnail: '',
    noticeText: '暂无通知',
    noticeList: [],
    bentoMain: {},
    bentoSection: [],
    userPoints: 1250,

    // 瀑布流
    activeTab: 'recommend',
    feedTabsSticky: false,
    loading: true,
    hasMore: false,
    feedData: {},
    feedItems: [],
    hasData: false,

    // 骨架屏
    skeletonCount: 3,

    // 滚动联动控制
    newsAutoplay: false,

    // 防止重复加载标志
    hasLoadedOnce: false
  },

  onLoad() {
    console.log('[首页] 页面加载')
    this.initUserGroup() // 初始化用户分组
    this.initCloud()
    this.loadHomepage()
    this.initSearchTypewriter()
    this.silentLogin()
    this.setData({ hasLoadedOnce: true })
  },

  onReady() {
    this.initScrollObservers()
  },

  onShow() {
    // 🔥 允许 onShow 刷新数据（用户可能从其他页面返回）
    console.log('[首页] onShow - 刷新数据')
    this.loadHomepage()
    this.initUserGroup()
    this.initCloud()
    this.loadHomepage()
    this.setData({ hasLoadedOnce: true })
  },

  // 页面卸载时清除定时器
  onUnload() {
    if (this.searchTimer) clearInterval(this.searchTimer)
    if (this._scrollTimer) clearTimeout(this._scrollTimer)
    if (this.newsObserver) this.newsObserver.disconnect()
  },

  // ==================== 初始化用户分组 ====================
  initUserGroup() {
    // 从缓存读取用户信息
    const userInfo = wx.getStorageSync('userInfo') || {}
    const userGroup = userInfo.group || this.data.identityMode || 'guest'
    
    this.setData({ currentUserGroup: userGroup })
    console.log('[首页] 当前用户分组:', userGroup)
  },

  // ==================== 导航栏吸顶效果（统一滚动管理） ====================
  handleScroll(e) {
    const scrollTop = this.normalizeScrollTop(e)
    if (!Number.isFinite(scrollTop)) return

    const now = Date.now()
    const shouldDefer = this._lastScrollTime && now - this._lastScrollTime < SCROLL_THROTTLE_MS
    this._lastScrollTop = scrollTop

    if (shouldDefer) {
      if (this._scrollTimer) return
      this._scrollTimer = setTimeout(() => {
        this._scrollTimer = null
        this.applyScrollState(this._lastScrollTop)
        this._lastScrollTime = Date.now()
      }, SCROLL_THROTTLE_MS)
      return
    }

    this._lastScrollTime = now
    this.applyScrollState(scrollTop)
  },

  normalizeScrollTop(e) {
    if (!e) return 0
    if (typeof e.scrollTop === 'number') return e.scrollTop
    if (e.detail && typeof e.detail.scrollTop === 'number') return e.detail.scrollTop
    return 0
  },

  applyScrollState(scrollTop) {
    const nextNavbarWhite = scrollTop > 100
    const nextFeedSticky = scrollTop > 600

    const payload = {}
    if (this.data.scrollY !== scrollTop) payload.scrollY = scrollTop
    if (this.data.navbarWhite !== nextNavbarWhite) payload.navbarWhite = nextNavbarWhite
    if (this.data.feedTabsSticky !== nextFeedSticky) payload.feedTabsSticky = nextFeedSticky

    if (Object.keys(payload).length) {
      this.setData(payload)
    }
  },

  // ==================== 滚动可见性观测（按需启动动画/自动播放） ====================
  initScrollObservers() {
    try {
      this.newsObserver = this.createIntersectionObserver({ observeAll: false })
      this.newsObserver.relativeToViewport({ bottom: -80 })
      this.newsObserver.observe('.section-news', (res) => {
        if (res.intersectionRatio > 0) {
          this.setData({ newsAutoplay: true })
        }
      })
    } catch (err) {
      console.warn('[首页] IntersectionObserver 初始化失败', err)
    }
  },

  // ==================== 搜索框跑马灯 ====================
  initSearchTypewriter() {
    this.searchTimer = setInterval(() => {
      const nextIndex = (this.data.searchIndex + 1) % this.data.searchTexts.length
      this.setData({
        searchIndex: nextIndex,
        searchText: this.data.searchTexts[nextIndex]
      })
    }, 3000)
  },

  handleSearch() {
    wx.navigateTo({ url: '/pages/products/products' })
  },

  // ==================== 第二排卡片跳转 ====================
  goToNews() {
    // 企业动态：暂时跳到资讯/动态列表，可按需调整路由
    wx.navigateTo({ url: '/pages/feeds/feeds' })
  },

  goToProduct() {
    // 产品展示：跳到产品列表页
    wx.navigateTo({ url: '/pages/products/products' })
  },

  goToProductList() {
    wx.navigateTo({ url: '/pages/products/products' })
  },

  goToProductDetail(e) {
    const { id, route } = e.currentTarget.dataset
    if (route) {
      wx.navigateTo({ url: route })
      return
    }
    wx.navigateTo({ url: `/pages/product-detail/product-detail?id=${id}` })
  },

  previewProductImage(e) {
    const { image, id } = e.currentTarget.dataset
    const urls = (this.data.productList || []).map(item => item.image).filter(Boolean)
    if (!image && urls.length === 0) return
    wx.previewImage({ current: image || urls[0], urls: urls.length ? urls : [image] })
    console.log('[产品预览] 打开', id)
  },

  onProductImgError(e) {
    const { id } = e.currentTarget.dataset
    const list = this.data.productList || []
    const idx = list.findIndex(item => item.id === id)
    if (idx !== -1) {
      const key = `productList[${idx}].image`
      this.setData({ [key]: '' })
    }
  },

  addToCart(e) {
    e.stopPropagation()
    const { id } = e.currentTarget.dataset
    wx.showToast({ title: '已加入购物车', icon: 'success' })
    console.log('[购物车] add', id)
  },

  goToNewsDetail(e) {
    const { id } = e.currentTarget.dataset
    wx.navigateTo({ url: `/pages/news-detail/news-detail?id=${id}` })
  },

  goToNewsList() {
    const url = this.data.newsListRoute || '/pages/news/news'
    wx.switchTab({ url })
  },

  // ==================== 身份切换 ====================
  toggleIdentity() {
    const newMode = this.data.identityMode === 'neighbor' ? 'purchase' : 'neighbor'
    this.setData({ 
      identityMode: newMode,
      currentUserGroup: newMode // 同步更新用户组
    })
    
    // 身份切换后需要重新加载首页
    this.forceReload()
    
    wx.showToast({
      title: newMode === 'neighbor' ? '已切换到邻居模式' : '已切换到采购模式',
      icon: 'none'
    })
  },

  // ==================== 强制刷新首页 ====================
  forceReload() {
    console.log('[首页] 强制刷新')
    this.setData({ hasLoadedOnce: false })
    this.loadHomepage()
  },

  handleAiRecommend() {
    const action = this.data.aiSceneConfig.action
    this.navigateToPage(action)
  },

  // ==================== 金刚区交互 ====================
  handleKongPress(e) {
    const { index } = e.currentTarget.dataset
    this.setData({ pressedItem: index })
  },

  handleKongRelease() {
    this.setData({ pressedItem: -1 })
  },

  handleKongTap(e) {
    const { route } = e.currentTarget.dataset
    this.navigateToPage(route)
  },

  // ==================== Banner交互 ====================
  pauseBanner() {
    this.setData({ bannerPaused: true })
  },

  resumeBanner() {
    this.setData({ bannerPaused: false })
  },

  onBannerChange(e) {
    const { current } = e.detail
    this.setData({ bannerIndex: current })
    
    // 从 renderList 中获取 banner 数据
    const bannerModule = this.data.renderList.find(item => item.type === 'banner')
    if (bannerModule && bannerModule.data && bannerModule.data[current]) {
      const currentBanner = bannerModule.data[current]
      // 🔥 沉浸式背景：优先与轮播图同源（overlayImage），其次 bgImage / image
      const newBgImage = currentBanner.overlayImage || currentBanner.bgImage || currentBanner.imageUrl || currentBanner.image || ''
      const themeColor = currentBanner.themeColor || '#d6a874'

      // 同步模糊背景为当前轮播图
      this.setData({ 
        currentBannerImg: newBgImage,
        searchBtnColor: themeColor
      })

      const currentShown = this.data.showLayer === 'a' ? this.data.layerAImage : this.data.layerBImage
      if (newBgImage === currentShown) return

      // 双层交替：将未显示的层更新为新图，再切换显示层，避免闪烁
      const nextLayer = this.data.showLayer === 'a' ? 'b' : 'a'
      const updateData = nextLayer === 'a'
        ? { layerAImage: newBgImage }
        : { layerBImage: newBgImage }

      this.setData({ ...updateData })

      // 下一帧切换展示层，触发 CSS opacity 过渡
      setTimeout(() => {
        this.setData({ showLayer: nextLayer })
      }, 20)
    }
  },

  handleBannerTap(e) {
    const { route } = e.currentTarget.dataset
    if (route) {
      this.navigateToPage(route)
    }
  },

  // ==================== 磁贴区交互 ====================
  goFactory() {
    wx.navigateTo({ url: '/pages/products/products' })
  },

  goNotice() {
    wx.showToast({ title: '园区通知页面', icon: 'none' })
  },

  goPoints() {
    wx.showToast({ title: '积分兑换页面', icon: 'none' })
  },

  // ==================== 瀑布流与Tab ====================
  switchTab(e) {
    const { tab } = e.currentTarget.dataset
    this.setData({
      activeTab: tab,
      loading: false,
      feedItems: (this.data.feedData[tab] || [])
    })
  },

  // ==================== 核心：加载首页数据 ====================
  async loadHomepage() {
    this.setData({ loading: true })
    wx.showNavigationBarLoading()

    try {
      // ✅ 改为调用 V2 渲染接口
      const res = await get('/homepage/v2')
      console.log('[首页] API 原始响应:', JSON.stringify(res, null, 2))
      
      const sections = res?.data?.sections || []
      
      console.log('[首页] 解析后的 sections:', JSON.stringify(sections, null, 2))

      // 构造渲染队列
      const renderList = []
      let remoteNoticeMessages = null
      let newsListData = this.data.newsList || []
      let newsListRoute = this.data.newsListRoute || '/pages/news/news'
      let productList = this.data.productList || []

      sections.forEach(section => {
        if (section.key === 'banner' && section.items) {
          const bannerItems = (section.items || []).slice(0, 5)
          renderList.push({
            type: 'banner',
            block_key: 'banner',
            data: bannerItems.map(item => ({
              id: item.id || Math.random(),
              bgImage: item.bgImage || item.image_url || '',
              overlayImage: item.overlayImage || '',
              imageUrl: item.overlayImage || item.image_url || item.bgImage || '',
              title: item.title,
              subtitle: item.subtitle,
              text: item.title, // 兼容旧字段
              route: item.linkValue
            }))
          })
        }

        if (section.key === 'core_grid' && section.items) {
          // 处理异形四宫格：补全 imageUrl/route 等字段，避免字段名不一致导致不渲染
          const normalizeCard = (card = {}) => {
            const image = card.image || card.image_url || card.imageUrl || ''
            const route = card.linkValue || card.route || ''
            return {
              title: card.title || '',
              image,
              imageUrl: image,
              route,
              linkType: card.linkType || 'page'
            }
          }

          const items = section.items || {}

          renderList.push({
            type: 'core_grid',
            block_key: 'core_grid',
            data: {
              left: normalizeCard(items.left),
              rightTop: normalizeCard(items.rightTop),
              rightBottom: normalizeCard(items.rightBottom)
            }
          })

          console.log('[首页] core_grid 规范化后:', renderList[renderList.length - 1])
        }

        if (section.key === 'notice_bar' && section.list) {
          remoteNoticeMessages = (section.list || []).slice(0, 5).map(item => item.text || item.title || '')
        }

        if (section.key === 'company_news' && section.list) {
          newsListData = (section.list || []).map((item, index) => {
            const typeClass = item.typeClass || (item.type === 'news' ? 'news' : 'activity')
            return {
              id: item.id || index,
              tag: item.tag || item.category || '动态',
              typeClass,
              title: item.title || item.text || '',
              date: item.date || item.time || '',
              image: item.image || item.image_url || item.cover || ''
            }
          })

          if (section.linkValue) {
            newsListRoute = section.linkValue
          }
        }

        if (section.key === 'product_showcase' && section.list) {
          productList = (section.list || []).map((item, index) => ({
            id: item.id || `prod_${index}`,
            name: item.title || item.name || '',
            image: item.image || item.image_url || '',
            stock: typeof item.stock === 'number' ? item.stock : 0,
            price: item.price || '',
            route: item.linkValue || ''
          }))
        }
      })

      // 如果后台未下发或列表为空，使用本地示例产品作为兜底
      if (!productList || productList.length === 0) {
        productList = this.data.productList
      }

      console.log('[首页] 渲染队列:', renderList)

      // === 强制插入“故事双卡片”模块，确保显示 ===
      const storyBlock = { type: 'story_double_card', block_key: 'story_double_card' }
      const coreGridIndex = renderList.findIndex(item => item.type === 'core_grid')
      if (coreGridIndex !== -1) {
        renderList.splice(coreGridIndex + 1, 0, storyBlock)
      } else {
        const bannerIndex = renderList.findIndex(item => item.type === 'banner')
        if (bannerIndex !== -1) {
          renderList.splice(bannerIndex + 1, 0, storyBlock)
        } else {
          renderList.unshift(storyBlock)
        }
      }

      // 🔥 设置初始沉浸式背景（第一张 banner）
      const bannerModule = renderList.find(item => item.type === 'banner')
      let initialBg = ''
      if (bannerModule && bannerModule.data && bannerModule.data[0]) {
        const firstBanner = bannerModule.data[0]
        initialBg = firstBanner.overlayImage || firstBanner.bgImage || firstBanner.imageUrl || firstBanner.image || ''
      }

      const firstBannerThemeColor = bannerModule?.data?.[0]?.themeColor || '#d6a874'

      this.setData({
        renderList,
        hasData: renderList.length > 0,
        loading: false,
        layerAImage: initialBg,
        layerBImage: initialBg,
        showLayer: 'a',
        currentBannerImg: initialBg,
        searchBtnColor: firstBannerThemeColor,
        noticeMessages: remoteNoticeMessages && remoteNoticeMessages.length ? remoteNoticeMessages : this.data.noticeMessages,
        newsList: newsListData,
        newsListRoute,
        productList
      })

      this.applyRenderList(renderList)

    } catch (err) {
      console.error('[首页] 加载失败', err)
      wx.showToast({ title: '加载失败', icon: 'none' })
      this.applyFallbackConfig()
    } finally {
      wx.hideNavigationBarLoading()
      wx.stopPullDownRefresh()
    }
  },

  // ==================== 应用渲染队列到页面数据 ====================
  applyRenderList(renderList) {
    // 🔥 配置驱动系统：WXML 直接使用 renderList，不需要同步旧变量
    console.log('[首页] applyRenderList 被调用，renderList 长度:', renderList.length)
    
    // ✅ 关键：把 renderList 写入 data，这样 WXML 才能访问
    this.setData({
      renderList: renderList,
      hasData: renderList.length > 0,
      loading: false
    })
    
    // 只处理需要同步到 data 的辅助字段
    renderList.forEach(item => {
      if (item.type === 'feed') {
        this.setData({
          feedItems: item.data || []
        })
      }
    })
    
    console.log('[首页] applyRenderList 完成，已写入 data.renderList')
  },

  // ==================== 本地假数据（降级方案） ====================
  getMockData() {
    return {
      banners: [
        { id: 1, image_url: 'https://picsum.photos/750/320?random=1', title: '欢迎来到金路智慧工业园', route: 'pages/home/home' },
        { id: 2, image_url: 'https://picsum.photos/750/320?random=2', title: '园区服务一站式体验', route: 'pages/life/life' },
        { id: 3, image_url: 'https://picsum.photos/750/320?random=3', title: '优质商品 超值价格', route: 'pages/store/store' }
      ],
      grid_items: [
        { id: 1, icon: '🍔', name: '食堂点餐', color: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', route: 'pages/catering/catering' },
        { id: 2, icon: '💡', name: '水电缴费', color: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', route: 'pages/life/bill/bill' },
        { id: 3, icon: '🛒', name: '超市购物', color: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', route: 'pages/life/market/market' },
        { id: 4, icon: '🔧', name: '维修报修', color: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)', route: 'pages/life/cooperate/repair/repair' },
        { id: 5, icon: '🏘️', name: '社区服务', color: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)', route: 'pages/life/life', badge: '3' },
        { id: 6, icon: '🏭', name: '工厂采购', color: 'linear-gradient(135deg, #30cfd0 0%, #330867 100%)', route: 'pages/products/products' },
        { id: 7, icon: '🏪', name: '园区商城', color: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)', route: 'pages/store/store' },
        { id: 8, icon: '📦', name: '更多服务', color: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)', route: 'pages/life/life' }
      ],
      ai_rules: [
        {
          targetModes: ['neighbor'],
          start_hour: 6,
          end_hour: 10,
          emoji: '☀️',
          text: '早上好！今日食堂早餐8折',
          buttonText: '立即查看',
          gradient: 'linear-gradient(135deg, #FFDEE9 0%, #B5FFFC 100%)',
          action: 'canteen'
        },
        {
          targetModes: ['neighbor'],
          start_hour: 17,
          end_hour: 22,
          emoji: '🌙',
          text: '晚上好！超市生鲜限时特价',
          buttonText: '去逛逛',
          gradient: 'linear-gradient(135deg, #A8EDEA 0%, #FED6E3 100%)',
          action: 'market'
        }
      ],
      bento_main: {
        imageUrl: 'https://picsum.photos/400/300?random=10',
        title: '工厂直供',
        subtitle: '品质保证 · 优惠多多',
        video_thumb: 'https://picsum.photos/200/150?random=11'
      },
      notice: {
        text: '📢 园区通知：周五下午2点举行消防演练，请各单位做好准备'
      }
    }
  },

  getMatchedAiRule(aiRules = []) {
    const { identityMode } = this.data
    const hour = new Date().getHours()
    
    return aiRules.find((rule = {}) => {
      // 兼容 targetModes 字段
      const targetModes = rule.targetModes || []
      const identityMatch = targetModes.length === 0 || targetModes.includes(identityMode)
      
      const start = rule.start_hour
      const end = rule.end_hour
      
      // 时间匹配逻辑
      const timeMatch = (typeof start === 'number' && typeof end === 'number')
        ? (hour >= start && hour < end)
        : true

      return identityMatch && timeMatch
    })
  },

  // 云开发初始化
  initCloud() {
    if (this.cloudReady) return
    if (!wx.cloud) {
      console.warn('[首页] 未开启云开发')
      return
    }
    wx.cloud.init({ env: 'cloudbase-8gww82mo1f121576' })
    this.cloudReady = true
  },

  // 降级方案：本地默认配置
  applyFallbackConfig() {
    const activeTab = this.data.activeTab
    const feedData = this.data.feedData || {}
    const mock = this.getMockData()

    // 🔥 构造可渲染的 fallback 队列，至少保证 banner 可见
    const fallbackRenderList = [
      {
        type: 'banner',
        block_key: 'banner',
        data: (mock.banners || []).map((b) => ({
          id: b.id || Math.random(),
          bgImage: b.image_url || '',
          overlayImage: '',
          imageUrl: b.image_url || '',
          title: b.title,
          subtitle: '',
          text: b.title,
          route: b.route
        }))
      }
    ]

    const initialBg = fallbackRenderList[0]?.data?.[0]?.bgImage || fallbackRenderList[0]?.data?.[0]?.imageUrl || ''

    this.setData({
      banners: mock.banners || [],
      kongItems: [],
      kongList: [],
      aiSceneConfig: this.data.defaultAiConfig,
      bentoMain: {},
      bentoSection: [],
      noticeList: [],
      noticeText: '暂无通知',
      feedItems: feedData[activeTab] || [],
      loading: false,
      hasMore: false,
      renderList: fallbackRenderList,
      hasData: fallbackRenderList.length > 0,
      layerAImage: initialBg,
      layerBImage: initialBg,
      showLayer: 'a',
      currentBannerImg: initialBg,
      searchBtnColor: '#d6a874'
    })
    this.applyRenderList(fallbackRenderList)
    wx.stopPullDownRefresh()
  },

  handleFeedTap(e) {
    const { id, type } = e.currentTarget.dataset
    if (type === 'product') {
      wx.navigateTo({ url: `/pages/product-detail/product-detail?id=${id}` })
    } else if (type === 'service') {
      wx.showToast({ title: '服务详情页面', icon: 'none' })
    } else if (type === 'content') {
      wx.showToast({ title: '内容详情页面', icon: 'none' })
    }
  },

  addToCart(e = {}) {
    if (typeof e.stopPropagation === 'function') {
      e.stopPropagation()
    }

    const id = e?.currentTarget?.dataset?.id || e?.id
    const product = (this.data.productList || []).find((p) => p.id === id)

    if (!product) {
      wx.showToast({ title: '商品不存在', icon: 'none' })
      return
    }

    if (product.stock === 0) {
      wx.showToast({ title: '到货后再试', icon: 'none' })
      return
    }

    // 与商城页共用同一缓存键，保持购物车数据一致
    const cartItems = wx.getStorageSync('storeCart') || []
    const existed = cartItems.find((item) => item.id === product.id)

    if (existed) {
      existed.quantity = (existed.quantity || 1) + 1
    } else {
      cartItems.push({
        id: product.id,
        name: product.name,
        image: product.image,
        price: product.price || '',
        stock: product.stock,
        quantity: 1
      })
    }

    wx.setStorageSync('storeCart', cartItems)
    // 记录标记，便于进入商城时直接展开购物车
    wx.setStorageSync('storeOpenCart', true)

    this.updateCartBadge(cartItems)
    wx.showToast({ title: '已加入购物车', icon: 'success' })

    // 引导用户直接看到购物车
    wx.switchTab({ url: '/pages/store/store' })
  },

  updateCartBadge(cartItems = []) {
    const totalQty = cartItems.reduce((sum, item) => sum + (item.quantity || 0), 0)
    if (totalQty > 0) {
      wx.setTabBarBadge({ index: 2, text: String(totalQty) })
    } else {
      wx.removeTabBarBadge({ index: 2 })
    }
  },

  handleBuyNow(e) {
    e.stopPropagation()
    wx.showToast({ title: '已添加到购物车', icon: 'success' })
  },

  // ==================== 通用导航 ====================
  navigateToPage(route) {
    const routeMap = {
      canteen: '/pages/catering/catering',
      bill: '/pages/life/bill/bill',
      market: '/pages/life/market/market',
      repair: '/pages/life/cooperate/repair/repair',
      community: '/pages/life/life',
      store: '/pages/store/store',
      factory: '/pages/products/products',
      logistics: '/pages/store/store',
      invoice: '/pages/life/life',
      more: '/pages/life/life'
    }

    const url = routeMap[route]
    if (url) {
      wx.navigateTo({ url })
    }
  },

  // ==================== 无感登录 ====================
  silentLogin() {
    wx.login({
      success: (res) => {
        console.log('[首页] 静默登录成功', res.code)
        // 根据用户身份调整首页配置
        if (this.data.identityMode === 'purchase') {
          // 商户首页优化
        }
      }
    })
  },

  onShareAppMessage() {
    return {
      title: '金路生活 - 工业机械一站式平台',
      path: '/pages/home/home'
    }
  },

  // ==================== 下拉刷新 ====================
  onPullDownRefresh() {
    console.log('[首页] 下拉刷新触发')
    // 下拉刷新时强制重新加载
    this.forceReload()
    wx.showToast({
      title: '刷新中',
      icon: 'loading',
      duration: 500
    })
  },

  // ==================== 触底加载更多 ====================
  onReachBottom() {
    console.log('[首页] 到达页面底部')
    if (!this.data.hasMore) {
      wx.showToast({ title: '没有更多了', icon: 'none' })
    }
  }
})

