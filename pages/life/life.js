// 生活服务页 - 入口聚合（不在首页展开内容）
Page({
  data: {},

  // 导航：智慧食堂
  goCatering() {
    wx.navigateTo({ url: '/pages/catering/catering' })
  },

  // 导航：二手置换
  goMarket() {
    wx.navigateTo({ url: '/pages/life/market/market' })
  },

  // 导航：发布二手物品
  goMarketPublish() {
    wx.navigateTo({ url: '/pages/life/market/publish/publish' })
  },

  // 导航：生活缴费
  goBill() {
    wx.navigateTo({ url: '/pages/life/bill/bill' })
  },

  // 导航：跑腿服务
  goErrand() {
    wx.navigateTo({ url: '/pages/life/errand/errand' })
  },

  // 导航：岗位应聘
  goRecruit() {
    wx.navigateTo({ url: '/pages/life/jobs/jobs' })
  },

  // 导航：生产协作 - 维修/安装
  goRepair() {
    wx.navigateTo({ url: '/pages/life/cooperate/repair/repair' })
  },

  // 导航：网络/软件服务
  goITService() {
    wx.navigateTo({ url: '/pages/life/cooperate/it/it' })
  },

  // 园区事务协助
  goAssist() {
    wx.navigateTo({ url: '/pages/life/assist/assist' })
  },

  // 园区改进建议
  goSuggest() {
    wx.navigateTo({ url: '/pages/life/suggest/suggest' })
  },
  
})