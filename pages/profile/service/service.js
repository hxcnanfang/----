Page({
  data:{ tickets:[ { id:1, title:'设备 A1 噪音偏大', time:'2025-12-18 09:30', status:'处理中' } ] },
  newTicket(){ wx.showToast({ title:'发起售后占位', icon:'none' }) }
})