Page({
  data:{
    typeOptions:['流程优化','设备/环境改善','管理优化','福利与制度','其他园区建议'],
    form:{type:'',desc:''}
  },
  onTypeChange(e){ this.setData({form:{...this.data.form,type:this.data.typeOptions[e.detail.value]}}) },
  onDesc(e){ this.setData({form:{...this.data.form,desc:e.detail.value}}) },
  submit(){
    const {type,desc}=this.data.form;
    if(!type){ wx.showToast({title:'请选择建议类型',icon:'none'}); return; }
    if(!desc||!desc.trim()){ wx.showToast({title:'请填写建议内容',icon:'none'}); return; }
    const list = wx.getStorageSync('suggestList')||[];
    list.push({type,desc,time:Date.now(),status:'已记录'});
    wx.setStorageSync('suggestList',list);
    wx.showToast({title:'已提交',icon:'success'});
    setTimeout(()=>{ wx.navigateBack({delta:1}); },800);
  }
})
