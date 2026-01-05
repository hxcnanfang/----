Page({
  data:{ title:'', price:'', city:'', contact:'', desc:'' },
  iTitle(e){ this.setData({ title:e.detail.value }) },
  iPrice(e){ this.setData({ price:e.detail.value }) },
  iCity(e){ this.setData({ city:e.detail.value }) },
  iContact(e){ this.setData({ contact:e.detail.value }) },
  iDesc(e){ this.setData({ desc:e.detail.value }) },
  submit(){
    if(!this.data.title){ wx.showToast({ title:'请填写标题', icon:'none' }); return }
    wx.showToast({ title:'已发布（占位）', icon:'success' })
    setTimeout(()=> wx.navigateBack(), 800)
  }
})