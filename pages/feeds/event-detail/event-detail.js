Page({
  data:{
    event:{ title:'', time:'', desc:'', poster:'' }
  },
  onLoad(query){
    const id = Number(query.id || 0)
    const map = {
      1:{ title:'年度用户大会 · 深圳站', time:'2026-01-10 14:00', desc:'现场议程：\n- 产品深度解析\n- 标杆客户分享\n- 圆桌问答', poster:'https://img.yzcdn.cn/vant/apple-1.jpg' },
      2:{ title:'新品发布会 · 线上直播', time:'2026-02-05 19:30', desc:'一站式了解新品亮点与核心技术路线。', poster:'https://img.yzcdn.cn/vant/cat.jpeg' }
    }
    this.setData({ event: map[id] || { title:'活动不存在', time:'', desc:'', poster:'' } })
  },
  handleSignup(){
    wx.showToast({ title:'报名通道即将开放', icon:'none' })
  }
})