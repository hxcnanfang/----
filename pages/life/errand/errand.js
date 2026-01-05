Page({
  data:{ active:'publish', types:['代买','代送','代办事'], typeIndex:0, desc:'', pay:'', orders:[
    { id:1, type:'代买', pay:20, desc:'帮忙代买感冒药，送至1号楼' },
    { id:2, type:'代送', pay:15, desc:'帮忙把文件送至B栋前台' }
  ] },
  switchTab(e){ this.setData({ active:e.currentTarget.dataset.k }) },
  onTypeChange(e){ this.setData({ typeIndex:Number(e.detail.value) }) },
  iDesc(e){ this.setData({ desc:e.detail.value }) },
  iPay(e){ this.setData({ pay:e.detail.value }) },
  submit(){ wx.showToast({ title:'已发布（占位）', icon:'success' }) },
  takeOrder(e){ wx.showToast({ title:`已接单（占位）`, icon:'success' }) }
})