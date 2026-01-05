Page({
  data:{
    menu:[
      { id:1, name:'番茄牛腩饭', cal:680, tag:'人气' },
      { id:2, name:'茶树菇滑鸡', cal:520, tag:'清淡' },
      { id:3, name:'青椒肉丝', cal:610, tag:'经典' }
    ]
  },
  order(e){
    const id = e.currentTarget.dataset.id
    wx.showToast({ title:`下单占位：${id}`, icon:'success' })
  }
})