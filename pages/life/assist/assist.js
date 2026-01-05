Page({
  data:{
    typeOptions:['园区设施','工作环境','生活协助','其他园区问题'],
    form:{type:'',desc:'',image:''}
  },
  onTypeChange(e){ this.setData({form:{...this.data.form,type:this.data.typeOptions[e.detail.value]}}) },
  onDesc(e){ this.setData({form:{...this.data.form,desc:e.detail.value}}) },
  chooseImage(){
    wx.chooseImage({count:1,success:res=>{
      const path=res.tempFilePaths[0];
      this.setData({form:{...this.data.form,image:path}});
    }});
  },
  submit(){
    const {type,desc,image}=this.data.form;
    if(!type){ wx.showToast({title:'请选择问题类型',icon:'none'}); return; }
    if(!desc||!desc.trim()){ wx.showToast({title:'请填写问题描述',icon:'none'}); return; }
    const list = wx.getStorageSync('assistTickets')||[];
    list.push({type,desc,image,time:Date.now(),status:'已收到'});
    wx.setStorageSync('assistTickets',list);
    wx.showToast({title:'已提交',icon:'success'});
    setTimeout(()=>{ wx.navigateBack({delta:1}); },800);
  }
})
