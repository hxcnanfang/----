Page({
  data:{
    sexOptions:['男','女'],
    jobOptions:['数控操作','机修/设备维护','焊工/钳工','质检/PMC/仓管','行政/司机/后勤'],
    eduOptions:['初中','高中/中专','大专','本科及以上'],
    yesNo:['是','否'],
    form:{}
  },
  iName(e){this.setData({form:{...this.data.form,name:e.detail.value}})},
  iSex(e){this.setData({form:{...this.data.form,sex:this.data.sexOptions[e.detail.value]}})},
  iAge(e){this.setData({form:{...this.data.form,age:e.detail.value}})},
  iContact(e){this.setData({form:{...this.data.form,contact:e.detail.value}})},
  iJob(e){this.setData({form:{...this.data.form,job:this.data.jobOptions[e.detail.value]}})},
  iEdu(e){this.setData({form:{...this.data.form,edu:this.data.eduOptions[e.detail.value]}})},
  iYears(e){this.setData({form:{...this.data.form,years:e.detail.value}})},
  iSalary(e){this.setData({form:{...this.data.form,salary:e.detail.value}})},
  iShift(e){this.setData({form:{...this.data.form,shift:this.data.yesNo[e.detail.value]}})},
  iCert(e){this.setData({form:{...this.data.form,cert:e.detail.value}})},
  iHealth(e){this.setData({form:{...this.data.form,health:e.detail.value}})},
  iStart(e){this.setData({form:{...this.data.form,start:e.detail.value}})},
  submit(){
    if(!this.data.form.name||!this.data.form.contact||!this.data.form.job){
      wx.showToast({title:'请完善姓名/联系方式/岗位',icon:'none'});return;
    }
    const list = (wx.getStorageSync('jobApplyList')||[]);
    list.push({...this.data.form, time:Date.now()});
    wx.setStorageSync('jobApplyList', list);
    wx.showToast({title:'已提交',icon:'success'});
    setTimeout(()=>{ wx.navigateBack({delta:1}); },800);
  }
})
