// 商城页面 - 4大类商品中心
Page({
  data: {
    // 当前Tab（4大类）
    activeTab: 'product', // product | consumable | oem | points
    
    // 产品分类（Tab 1）
    productCategories: [
      { id: 'all', name: '全部产品' },
      { id: 'drying', name: '烘干设备' },
      { id: 'crushing', name: '破碎设备' },
      { id: 'sand', name: '制砂设备' },
      { id: 'grinding', name: '粉碎/磨粉' },
      { id: 'mining', name: '选矿设备' },
      { id: 'plastic', name: '塑料破碎' },
      { id: 'conveyor', name: '输送设备' },
      { id: 'screening', name: '筛分设备' },
      { id: 'feeding', name: '给料/提升' },
      { id: 'vibration', name: '振动设备' },
      { id: 'env', name: '环保设备' },
      { id: 'waste', name: '垃圾处理' },
      { id: 'custom', name: '非标机械' },
      { id: 'pharma', name: '制药/膏药设备' },
      { id: 'recovery', name: '金属回收' }
    ],
    activeProductCategory: 'all',
    
    // 产品数据
    products: [
      { id: 1, name: 'HD-2000烘干机', category: 'drying', price: 45000, image: 'linear-gradient(135deg, #E8F5E9, #C8E6C9)', spec: '双筒设计' },
      { id: 2, name: 'CS100破碎机', category: 'crushing', price: 58000, image: 'linear-gradient(135deg, #E3F2FD, #BBDEFB)', spec: '颚式破碎' },
      { id: 3, name: 'VSI制砂机', category: 'sand', price: 68000, image: 'linear-gradient(135deg, #FFF3E0, #FFE0B2)', spec: '冲击式' },
      { id: 4, name: 'MQG2400磨粉机', category: 'grinding', price: 52000, image: 'linear-gradient(135deg, #F3E5F5, #E1BEE7)', spec: '2400型' },
      { id: 5, name: '选矿摇床', category: 'mining', price: 38000, image: 'linear-gradient(135deg, #E0F2F1, #B2DFDB)', spec: '6S型' },
      { id: 6, name: '塑料粉碎机', category: 'plastic', price: 15000, image: 'linear-gradient(135deg, #FFEBEE, #FFCDD2)', spec: '高速刀片' },
      { id: 7, name: '全自动膏药生产线', category: 'pharma', price: 128000, image: 'linear-gradient(135deg, #cfd9df, #e2ebf0)', spec: '贴牌膏药一体线' }
    ],
    filteredProducts: [],
    
    // 耗材或配套分类（Tab 2）
    consumableCategories: [
      { id: 'all', name: '全部耗材' },
      { id: 'weld', name: '焊接设备/焊材' },
      { id: 'fastener', name: '五金紧固件类' },
      { id: 'electric', name: '电气设备/成套电气' },
      { id: 'bearing', name: '轴承' },
      { id: 'electrical', name: '电工电气耗材/五金电料' }
    ],
    activeConsumableCategory: 'all',
    
    // 耗材或配套数据
    consumables: [
      { id: 101, name: '焊条E7016', category: 'weld', price: 45, image: 'linear-gradient(135deg, #E8F5E9, #C8E6C9)', spec: '3.2mm 5kg' },
      { id: 102, name: '电焊机380V', category: 'weld', price: 2800, image: 'linear-gradient(135deg, #E3F2FD, #BBDEFB)', spec: '500A逆变' },
      { id: 103, name: '高强螺栓M16', category: 'fastener', price: 8, image: 'linear-gradient(135deg, #FFF3E0, #FFE0B2)', spec: '1.0kg' },
      { id: 104, name: '配电柜三相', category: 'electric', price: 4500, image: 'linear-gradient(135deg, #F3E5F5, #E1BEE7)', spec: '380V 100A' },
      { id: 105, name: '深沟球轴承6008', category: 'bearing', price: 280, image: 'linear-gradient(135deg, #E0F2F1, #B2DFDB)', spec: '40×68×15mm' },
      { id: 106, name: '电缆铜芯2.5MM²', category: 'electrical', price: 12, image: 'linear-gradient(135deg, #FFEBEE, #FFCDD2)', spec: '1米' }
    ],
    filteredConsumables: [],
    
    // 原厂配件分类（Tab 3 - 易损件）
    oemCategories: [
      { id: 'all', name: '全部易损件' },
      { id: 'belt', name: '皮带/轮组' },
      { id: 'seal', name: '密封件' },
      { id: 'wear', name: '耐磨件' },
      { id: 'brake', name: '制动件' }
    ],
    activeOemCategory: 'all',
    
    // 原厂配件数据（易损件）
    oemParts: [
      { id: 201, name: '原厂皮带组', category: 'belt', price: 680, image: 'linear-gradient(135deg, #E8F5E9, #C8E6C9)', spec: '长度10m' },
      { id: 202, name: '高温密封圈', category: 'seal', price: 120, image: 'linear-gradient(135deg, #E3F2FD, #BBDEFB)', spec: '30个装' },
      { id: 203, name: '耐磨衬板', category: 'wear', price: 450, image: 'linear-gradient(135deg, #FFF3E0, #FFE0B2)', spec: '高硬度合金' },
      { id: 204, name: '制动摩擦片', category: 'brake', price: 320, image: 'linear-gradient(135deg, #F3E5F5, #E1BEE7)', spec: '原厂品质' },
      { id: 205, name: '原厂轮组', category: 'belt', price: 850, image: 'linear-gradient(135deg, #E0F2F1, #B2DFDB)', spec: '精密加工' },
      { id: 206, name: '胶木塞', category: 'seal', price: 45, image: 'linear-gradient(135deg, #FFEBEE, #FFCDD2)', spec: '橡胶材质' }
    ],
    filteredOemParts: [],
    
    // 积分兑换商品（Tab 4 - 劳保用品瀑布流）
    pointsGoods: [
      { id: 301, name: '安全帽', points: 3000, image: 'linear-gradient(135deg, #667eea, #764ba2)', h: 140 },
      { id: 302, name: '工作服套装', points: 8000, image: 'linear-gradient(135deg, #f093fb, #f5576c)', h: 180 },
      { id: 303, name: '防护手套', points: 1500, image: 'linear-gradient(135deg, #4facfe, #00f2fe)', h: 120 },
      { id: 304, name: '洗衣粉', points: 800, image: 'linear-gradient(135deg, #43e97b, #38f9d7)', h: 100 },
      { id: 305, name: '香皂盒装', points: 600, image: 'linear-gradient(135deg, #fa709a, #fee140)', h: 90 },
      { id: 306, name: '劳保鞋', points: 6000, image: 'linear-gradient(135deg, #30cfd0, #330867)', h: 160 },
      { id: 307, name: '反光背心', points: 2500, image: 'linear-gradient(135deg, #a8edea, #fed6e3)', h: 130 },
      { id: 308, name: '毛巾套装', points: 1200, image: 'linear-gradient(135deg, #ff9a9e, #fecfef)', h: 110 }
    ],
    pointsLeft: [],
    pointsRight: [],
    
    // 购物车
    cartCount: 0,
    cartItems: [],
    cartVisible: false,
    cartTotalPrice: '0.00',
    cartTotalQty: 0
  },

  onLoad() {
    // 初始化过滤数据
    this.setData({
      filteredProducts: this.data.products,
      filteredConsumables: this.data.consumables,
      filteredOemParts: this.data.oemParts
    })
    this.filterByCategory()
    this.arrangeWaterfall()
  },

  onShow() {
    try {
      const tab = wx.getStorageSync('storeTab')
      if (tab) {
        this.setData({ activeTab: tab })
        wx.removeStorageSync('storeTab')
      }
    } catch (e) {}
    this.loadCartFromStorage()
    try {
      const open = wx.getStorageSync('storeOpenCart')
      if (open) {
        this.setData({ cartVisible: true })
        wx.removeStorageSync('storeOpenCart')
      }
    } catch (e) {}
  },

  // Tab切换（4大类）
  switchTab(e) {
    const { tab } = e.currentTarget.dataset
    this.setData({ activeTab: tab })
  },

  // 分类切换
  selectCategory(e) {
    const { type, id } = e.currentTarget.dataset
    const categoryKey = `active${type}Category`
    this.setData({ [categoryKey]: id })
    this.filterByCategory()
  },

  // 统一过滤逻辑
  filterByCategory() {
    const { activeTab, activeProductCategory, activeConsumableCategory, activeOemCategory } = this.data
    
    if (activeTab === 'product') {
      const filtered = activeProductCategory === 'all' 
        ? this.data.products 
        : this.data.products.filter(item => item.category === activeProductCategory)
      this.setData({ filteredProducts: filtered })
    } else if (activeTab === 'consumable') {
      const filtered = activeConsumableCategory === 'all'
        ? this.data.consumables
        : this.data.consumables.filter(item => item.category === activeConsumableCategory)
      this.setData({ filteredConsumables: filtered })
    } else if (activeTab === 'oem') {
      const filtered = activeOemCategory === 'all'
        ? this.data.oemParts
        : this.data.oemParts.filter(item => item.category === activeOemCategory)
      this.setData({ filteredOemParts: filtered })
    }
  },

  // 瀑布流布局
  arrangeWaterfall() {
    const pointsLeft = []
    const pointsRight = []
    this.data.pointsGoods.forEach((item, idx) => {
      if (idx % 2 === 0) pointsLeft.push(item)
      else pointsRight.push(item)
    })
    this.setData({ pointsLeft, pointsRight })
  },

  // 搜索
  handleSearch() {
    wx.showToast({ title: '商品搜索功能开发中', icon: 'none' })
  },

  // 购物车
  goCart() {
    this.setData({ cartVisible: true })
  },

  // 加入购物车
  addToCart(e) {
    const { id, name, price } = e.currentTarget.dataset
    const numPrice = Number(price) || 0
    const cartItems = [...this.data.cartItems]
    const exist = cartItems.find(item => item.id === id)
    if (exist) {
      exist.quantity += 1
    } else {
      cartItems.push({ id, name, price: numPrice, quantity: 1 })
    }
    this.setData({ cartItems })
    this.saveCart()
    this.updateCartSummary()
    this.updateTabBadge(cartItems)
    wx.showToast({ title: `已添加【${name}】`, icon: 'success' })
  },

    // 购物车数量调整
  changeQuantity(e) {
    const { id, delta } = e.currentTarget.dataset
    const cartItems = [...this.data.cartItems]
    const target = cartItems.find(item => item.id === id)
    if (!target) return
    target.quantity += Number(delta)
    if (target.quantity <= 0) {
      const idx = cartItems.findIndex(item => item.id === id)
      cartItems.splice(idx, 1)
    }
    this.setData({ cartItems })
    this.saveCart()
    this.updateCartSummary()
    this.updateTabBadge(cartItems)
  },

  closeCart() {
    this.setData({ cartVisible: false })
  },

  // 立即购买/询价
  buyNow(e) {
    const { id, name, action } = e.currentTarget.dataset
    const actionText = action === 'quote' ? '询价' : '购买'
    wx.showModal({
      title: `确认${actionText}`,
      content: `确定${actionText}【${name}】吗？`,
      confirmText: action === 'quote' ? '提交询价' : '立即支付',
      success: (res) => {
        if (res.confirm) {
          wx.showToast({ title: `${actionText}功能开发中`, icon: 'none' })
        }
      }
    })
  },

  // 积分兑换
  redeemItem(e) {
    const { id, name, points } = e.currentTarget.dataset
    wx.showModal({
      title: '确认兑换',
      content: `需要消耗 ${points} 积分，确定兑换【${name}】吗？`,
      confirmText: '确认兑换',
      success: (res) => {
        if (res.confirm) {
          wx.showToast({ title: '兑换成功！', icon: 'success' })
        }
      }
    })
  },

  // 加载/保存购物车
  loadCartFromStorage() {
    try {
      const cart = wx.getStorageSync('storeCart') || []
      this.setData({ cartItems: cart })
      this.updateCartSummary()
      this.updateTabBadge(cart)
    } catch (e) {}
  },

  saveCart() {
    try {
      wx.setStorageSync('storeCart', this.data.cartItems)
    } catch (e) {}
  },

  updateTabBadge(cartItems = []) {
    const totalQty = cartItems.reduce((sum, item) => sum + (item.quantity || 0), 0)
    if (totalQty > 0) {
      wx.setTabBarBadge({ index: 2, text: String(totalQty) })
    } else {
      wx.removeTabBarBadge({ index: 2 })
    }
  },

  updateCartSummary() {
    const cartItems = this.data.cartItems || []
    let totalQty = 0
    let totalPrice = 0
    cartItems.forEach(item => {
      totalQty += item.quantity || 0
      totalPrice += (item.price || 0) * (item.quantity || 0)
    })
    this.setData({
      cartTotalQty: totalQty,
      cartTotalPrice: totalPrice.toFixed(2),
      cartCount: totalQty
    })
  },

  checkout() {
    if (this.data.cartItems.length === 0) {
      wx.showToast({ title: '购物车为空', icon: 'none' })
      return
    }
    wx.showToast({ title: '结算功能开发中', icon: 'none' })
  },

  onShareAppMessage() {
    return {
      title: '金路官方商城 - 正品保障',
      path: '/pages/store/store'
    }
  }
})
