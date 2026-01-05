// B2B产品详情页
Page({
  data: {
    product: null,
    specs: [
      { label: '型号', value: 'ZBS-03' },
      { label: '功率', value: '15kW' },
      { label: '产能', value: '200件/小时' },
      { label: '尺寸', value: '2000×1500×1800mm' },
      { label: '重量', value: '850kg' },
      { label: '电源', value: '380V 50Hz' }
    ],
    gallery: [
      'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
    ],
    useCases: [
      { title: '汽车零部件制造', desc: '年产能提升35%，故障率降低60%' },
      { title: '精密仪器生产', desc: '精度提升至0.01mm，良品率达99.2%' },
      { title: '食品包装行业', desc: '生产效率提升40%，能耗降低25%' }
    ]
  },

  onLoad(options) {
    const { id } = options
    // 模拟数据
    this.setData({
      product: {
        id,
        name: 'ZBS系列智能设备',
        model: 'ZBS-03',
        desc: '适用于高强度工作场景，年产能提升40%'
      }
    })
  },

  contactSales() {
    wx.showActionSheet({
      itemList: ['拨打销售热线 400-123-4567', '在线咨询客服'],
      success: (res) => {
        if (res.tapIndex === 0) {
          wx.makePhoneCall({ phoneNumber: '4001234567' })
        } else {
          wx.showToast({ title: '客服功能开发中', icon: 'none' })
        }
      }
    })
  },

  onShareAppMessage() {
    return {
      title: `${this.data.product?.name} - 金路生活`,
      path: `/pages/product-detail/product-detail?id=${this.data.product?.id}`
    }
  }
})
