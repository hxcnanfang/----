Page({
  data:{ types:['水费','电费','燃气'], typeIndex:0, account:'' },
  onTypeChange(e){ this.setData({ typeIndex:Number(e.detail.value) }) },
  iAccount(e){ this.setData({ account:e.detail.value }) },
  queryPay(){
    if(!this.data.account){ wx.showToast({ title:'请输入户号', icon:'none' }); return }
    wx.showToast({ title:'对接第三方缴费（占位）', icon:'none' })
  }
})