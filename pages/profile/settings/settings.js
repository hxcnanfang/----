Page({
  data:{ isCertified: true },
  toggleCert(){ this.setData({ isCertified: !this.data.isCertified }); wx.showToast({ title:'设置已更新', icon:'none' }) },
  logout(){ wx.showToast({ title:'退出登录占位', icon:'none' }) }
})