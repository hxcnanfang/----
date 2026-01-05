Page({
  data:{
    tab:'mall',
    orders:{
      mall:[{ id:1, title:'配件订单 #A1001', time:'2025-12-20 10:30', status:'已完成' }],
      canteen:[{ id:2, title:'午餐 · 番茄牛腩饭', time:'2025-12-21 12:05', status:'已取餐' }],
      life:[{ id:3, title:'跑腿 · 代送文件', time:'2025-12-22 15:40', status:'进行中' }],
      points:[{ id:4, title:'积分兑换 · 品牌帽子', time:'2025-12-19 09:12', status:'已发货' }]
    }
  },
  switchTab(e){ this.setData({ tab:e.currentTarget.dataset.k }) }
})