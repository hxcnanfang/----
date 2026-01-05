Page({
  data:{
    list:[
      { id: 1, title: '显示器 27寸 2K', price: 500, city: '松江', pic: 'https://img.yzcdn.cn/vant/apple-1.jpg' },
      { id: 2, title: '电动自行车 9成新', price: 1200, city: '闵行', pic: 'https://img.yzcdn.cn/vant/cat.jpeg' },
      { id: 3, title: '工具套装', price: 180, city: '浦东', pic: 'https://img.yzcdn.cn/vant/apple-1.jpg' },
      { id: 4, title: '工学椅', price: 300, city: '嘉定', pic: 'https://img.yzcdn.cn/vant/cat.jpeg' }
    ],
    leftList:[],
    rightList:[]
  },
  onShow(){ this.split() },
  split(){
    const left=[], right=[]; this.data.list.forEach((it,i)=> (i%2?right:left).push(it));
    this.setData({ leftList:left, rightList:right })
  },
  goPublish(){ wx.navigateTo({ url:'/pages/life/market/publish/index' }) },
  contact(){ wx.showToast({ title:'IM 私信占位', icon:'none' }) }
})