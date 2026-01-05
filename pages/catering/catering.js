// 金路智慧食堂 - O2O点餐平台
Page({
  data: {
    // 分类列表
    categories: [
      { id: 'all', name: '全部菜品' },
      { id: 'riceBowl', name: '米饭套餐' },
      { id: 'noodles', name: '面食' },
      { id: 'soup', name: '汤品' },
      { id: 'vegetable', name: '时蔬' },
      { id: 'drinks', name: '饮品' }
    ],
    activeCategory: 'all',

    // 完整菜单
    allDishes: [
      { id: 1, category: 'riceBowl', name: '番茄牛腩饭', price: 15, image: 'linear-gradient(135deg, #E8F5E9, #C8E6C9)', tag: '招牌', desc: '嫩牛腩 番茄 鲜亮米饭' },
      { id: 2, category: 'riceBowl', name: '茶树菇滑鸡饭', price: 14, image: 'linear-gradient(135deg, #FFF3E0, #FFE0B2)', tag: '低脂', desc: '嫩鸡肉 茶树菇 营养均衡' },
      { id: 3, category: 'riceBowl', name: '红烧狮子头', price: 16, image: 'linear-gradient(135deg, #F3E5F5, #E1BEE7)', tag: '新品', desc: '肉质嫩 汤汁浓 下饭绝佳' },
      { id: 4, category: 'riceBowl', name: '豉油鸡腿饭', price: 13, image: 'linear-gradient(135deg, #FFEBEE, #FFCDD2)', tag: '', desc: '鸡腿鲜嫩 豉油香浓' },
      { id: 5, category: 'riceBowl', name: '黑椒牛柳饭', price: 18, image: 'linear-gradient(135deg, #E0F2F1, #B2DFDB)', tag: '', desc: '牛肉嫩滑 黑椒麻香' },
      { id: 6, category: 'noodles', name: '阳春白雪面', price: 8, image: 'linear-gradient(135deg, #E3F2FD, #BBDEFB)', tag: '', desc: '清汤清面 清爽口感' },
      { id: 7, category: 'noodles', name: '排骨汤面', price: 12, image: 'linear-gradient(135deg, #4facfe, #00f2fe)', tag: '热销', desc: '排骨高汤 鲜香醇厚' },
      { id: 8, category: 'noodles', name: '蚝油牛肉面', price: 14, image: 'linear-gradient(135deg, #43e97b, #38f9d7)', tag: '', desc: '牛肉爽滑 面条筋道' },
      { id: 9, category: 'noodles', name: '担担面', price: 11, image: 'linear-gradient(135deg, #fa709a, #fee140)', tag: '新品', desc: '麻辣香气 四川风味' },
      { id: 10, category: 'soup', name: '老火冬瓜薏米汤', price: 6, image: 'linear-gradient(135deg, #30cfd0, #330867)', tag: '养生', desc: '清热祛湿 老火至少4小时' },
      { id: 11, category: 'soup', name: '花旗参红枣鸡汤', price: 8, image: 'linear-gradient(135deg, #a8edea, #fed6e3)', tag: '养生', desc: '补气养血 滋补效果好' },
      { id: 12, category: 'soup', name: '冬虫夏草乌鸡汤', price: 18, image: 'linear-gradient(135deg, #ff9a9e, #fecfef)', tag: '高档', desc: '大补之品 珍稀食材' },
      { id: 13, category: 'vegetable', name: '清炒时蔬', price: 8, image: 'linear-gradient(135deg, #667eea, #764ba2)', tag: '素食', desc: '新鲜蔬菜 营养爆表' },
      { id: 14, category: 'vegetable', name: '酸辣土豆丝', price: 8, image: 'linear-gradient(135deg, #f093fb, #f5576c)', tag: '素食', desc: '酸辣够味 脆爽口感' },
      { id: 15, category: 'vegetable', name: '茄子煲', price: 10, image: 'linear-gradient(135deg, #4facfe, #00f2fe)', tag: '素食', desc: '软糯入味 家常美味' },
      { id: 16, category: 'drinks', name: '红茶珍珠奶茶', price: 5, image: 'linear-gradient(135deg, #43e97b, #38f9d7)', tag: '热销', desc: '珍珠Q弹 奶茶醇厚' },
      { id: 17, category: 'drinks', name: '柠檬蜂蜜水', price: 4, image: 'linear-gradient(135deg, #fa709a, #fee140)', tag: '', desc: '酸甜适口 清凉解渴' },
      { id: 18, category: 'drinks', name: '玉米须红糖水', price: 3, image: 'linear-gradient(135deg, #30cfd0, #330867)', tag: '养生', desc: '温暖肠胃 暖胃驱寒' }
    ],
    filteredDishes: [],

    // 购物车
    cart: [],
    cartVisible: false,
    totalPrice: 0,
    totalCount: 0
  },

  onLoad() {
    this.filterDishes()
  },

  // 分类过滤
  selectCategory(e) {
    const { id } = e.currentTarget.dataset
    this.setData({ activeCategory: id })
    this.filterDishes()
  },

  // 根据分类过滤菜品
  filterDishes() {
    const { activeCategory, allDishes } = this.data
    let filtered = allDishes
    if (activeCategory !== 'all') {
      filtered = allDishes.filter(item => item.category === activeCategory)
    }
    this.setData({ filteredDishes: filtered })
  },

  // 添加到购物车
  addToCart(e) {
    const { id, name, price } = e.currentTarget.dataset
    let cart = this.data.cart
    
    const priceNum = parseFloat(price)
    const existItem = cart.find(item => item.id == parseInt(id))
    
    if (existItem) {
      existItem.quantity += 1
    } else {
      cart.push({
        id: parseInt(id),
        name: name,
        price: priceNum,
        quantity: 1
      })
    }
    
    // 更新cart并重新计算总价
    this.setData({ cart })
    this.updateCartTotal()
    wx.showToast({ title: `已添加【${name}】`, icon: 'success' })
  },

  // 更新购物车合计
  updateCartTotal() {
    const { cart } = this.data
    let totalPrice = 0
    let totalCount = 0
    
    cart.forEach(item => {
      totalPrice += item.price * item.quantity
      totalCount += item.quantity
    })
    
    this.setData({
      cart,
      totalPrice: totalPrice.toFixed(2),
      totalCount
    })
    this.syncSharedCart()
  },

  // 打开购物车
  toggleCart() {
    this.setData({ cartVisible: !this.data.cartVisible })
  },

  // 移除购物车项
  removeFromCart(e) {
    const { index } = e.currentTarget.dataset
    const { cart } = this.data
    cart.splice(index, 1)
    this.updateCartTotal()
  },

  // 购物车数量加减
  changeQuantity(e) {
    const { index, action } = e.currentTarget.dataset
    const { cart } = this.data
    
    if (action === 'add') {
      cart[index].quantity += 1
    } else if (action === 'reduce' && cart[index].quantity > 1) {
      cart[index].quantity -= 1
    }
    
    this.updateCartTotal()
  },

  // 下单
  checkout() {
    const { totalCount } = this.data
    if (totalCount === 0) {
      wx.showToast({ title: '购物车为空', icon: 'none' })
      return
    }
    
    wx.showModal({
      title: '确认下单',
      content: `共${this.data.totalCount}件，总价¥${this.data.totalPrice}，确认结账吗？`,
      confirmText: '支付',
      success: (res) => {
        if (res.confirm) {
          wx.showToast({ title: '下单成功！', icon: 'success' })
          this.setData({ cart: [], totalPrice: 0, totalCount: 0, cartVisible: false })
          this.syncSharedCart()
        }
      }
    })
  },

  // 将食堂购物车同步到全局storeCart（供“我的”页和商城使用）
  syncSharedCart() {
    try {
      const shared = wx.getStorageSync('storeCart') || []
      // 保留非食堂来源的条目
      const keep = shared.filter(item => String(item.id).indexOf('catering-') !== 0)
      // 将当前食堂购物车映射为全局条目，避免与商城ID冲突
      const cateringItems = (this.data.cart || []).map(item => ({
        id: `catering-${item.id}`,
        name: item.name,
        price: item.price,
        quantity: item.quantity
      }))
      wx.setStorageSync('storeCart', [...keep, ...cateringItems])
    } catch (e) {}
  },

  onShareAppMessage() {
    return {
      title: '金路智慧食堂 - 健康美味每一天',
      path: '/pages/catering/catering'
    }
  }
})
