// B2B核心产品展厅
Page({
  data: {
    deviceSeries: [
      {
        id: 1,
        name: 'ZBS系列 - 智能设备',
        model: 'ZBS-03',
        desc: '适用于高强度工作场景，年产能提升40%',
        cover: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        tags: ['智能化', '高性能', '低能耗']
      },
      {
        id: 2,
        name: 'HPA系列 - 精密设备',
        model: 'HPA-200',
        desc: '精度达到0.01mm，广泛应用于精密制造',
        cover: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
        tags: ['高精度', '稳定性强', '易维护']
      },
      {
        id: 3,
        name: 'XTR系列 - 旗舰设备',
        model: 'XTR-Pro',
        desc: '行业标杆，连续运行8000小时无故障',
        cover: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
        tags: ['旗舰款', '工业级', '全球服务']
      }
    ]
  },

  goProductDetail(e) {
    const { id } = e.currentTarget.dataset
    wx.navigateTo({
      url: `/pages/product-detail/product-detail?id=${id}`
    })
  },

  onShareAppMessage() {
    return {
      title: '金路生活 - 核心设备展厅',
      path: '/pages/products/products'
    }
  }
})
