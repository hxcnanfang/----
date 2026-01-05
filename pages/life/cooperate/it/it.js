Page({
  data:{form:{}},
  iName(e){this.setData({form:{...this.data.form,name:e.detail.value}})},
  iContact(e){this.setData({form:{...this.data.form,contact:e.detail.value}})},
  iBrief(e){this.setData({form:{...this.data.form,brief:e.detail.value}})},
  submit(){
    if(!this.data.form.name||!this.data.form.contact){
      wx.showToast({title:'请填写联系人与方式',icon:'none'});return;
    }
    const list = (wx.getStorageSync('itRequestList')||[]);
    list.push({...this.data.form, time:Date.now()});
    wx.setStorageSync('itRequestList', list);
    wx.showToast({title:'已提交',icon:'success'});
    setTimeout(()=>{ wx.navigateBack({delta:1}); },800);
  }
})
