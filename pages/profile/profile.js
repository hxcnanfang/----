Page({
  data: {
    user: { 
      avatarUrl: 'https://img.yzcdn.cn/vant/cat.jpeg', 
      nickName: '未登录用户', 
      level: '普通会员', 
      memberCode: '8888 1234',
      isVip: false
    },
    isCertified: true,
    assets: { 
      points: 12345, 
      balance: '￥0.00', 
      coupons: 3 
    },
    orders: {
      unpaid: 0,
      unshipped: 0,
      unreceived: 2,
      completed: 8
    },
    cart: 0,
    cartItems: [],
    cartVisible: false,
    cartTotalPrice: '0.00',
    cartTotalQty: 0
  },
  
  onLoad() {
    // 页面加载时可以获取用户实际数据
  },

  onShow() {
    this.loadCartFromStorage()
  },

  // 第一屏：用户信息和快捷入口
  goProfile() { wx.navigateTo({ url: '/pages/profile/settings/settings' }) },
  goOrders() { wx.navigateTo({ url: '/pages/profile/orders/orders' }) },
  goCart() {
    this.loadCartFromStorage()
    this.setData({ cartVisible: true })
  },

  // 第二屏：核心资产
  goPoints() { wx.switchTab({ url: '/pages/store/store' }); try { wx.setStorageSync('storeTab', 'points') } catch(e) {} },
  goBalance() { wx.showToast({ title: '余额功能开发中', icon: 'none' }) },
  goCoupons() { wx.showToast({ title: '优惠券功能开发中', icon: 'none' }) },

  // 第三屏：核心服务
  goDevices() { wx.navigateTo({ url: '/pages/profile/devices/devices' }) },
  goService() { wx.navigateTo({ url: '/pages/profile/service/service' }) },
  goAddresses() { wx.navigateTo({ url: '/pages/profile/addresses/addresses' }) },
  goMyPosts() { wx.navigateTo({ url: '/pages/profile/my-posts/my-posts' }) },

  // 平台身份/权限
  goIdentity() { wx.navigateTo({ url: '/pages/profile/identity/identity' }) },

  // 我的提交
  goRecruit() { wx.navigateTo({ url: '/pages/life/jobs/jobs' }) },

  // 第四屏：其他服务
  goSettings() { wx.navigateTo({ url: '/pages/profile/settings/settings' }) },
  goAbout() { wx.showToast({ title: '关于我们页面开发中', icon: 'none' }) },
  logout() { wx.showToast({ title: '退出登录', icon: 'success' }) },

  // 购物车相关
  loadCartFromStorage() {
    try {
      const cart = wx.getStorageSync('storeCart') || []
      this.setData({ cartItems: cart })
      this.updateCartSummary()
    } catch (e) {}
  },

  saveCart() {
    try { wx.setStorageSync('storeCart', this.data.cartItems) } catch (e) {}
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
      cart: totalQty
    })
  },

  changeQuantity(e) {
    const { id, delta } = e.currentTarget.dataset
    const cartItems = [...this.data.cartItems]
    const target = cartItems.find(item => String(item.id) === String(id))
    if (!target) return
    target.quantity += Number(delta)
    if (target.quantity <= 0) {
      const idx = cartItems.findIndex(item => item.id === id)
      cartItems.splice(idx, 1)
    }
    this.setData({ cartItems })
    this.saveCart()
    this.updateCartSummary()
  },

  closeCart() { this.setData({ cartVisible: false }) },

  checkout() {
    if (!this.data.cartItems.length) {
      wx.showToast({ title: '购物车为空', icon: 'none' })
      return
    }
    wx.showToast({ title: '结算功能开发中', icon: 'none' })
  }
})