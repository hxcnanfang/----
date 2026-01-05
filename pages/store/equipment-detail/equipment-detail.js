Page({
  data:{
    product:{ name:'', images:[], video:'', specs:[], cases:[] }
  },
  onLoad(query){
    const id = Number(query.id||0)
    const map = {
      1: {
        name:'旗舰系列 A1',
        images:[
          'https://img.yzcdn.cn/vant/apple-1.jpg',
          'https://img.yzcdn.cn/vant/cat.jpeg'
        ],
        video:'https://vjs.zencdn.net/v/oceans.mp4',
        specs:[
          { k:'额定功率', v:'45 kW' },
          { k:'产能', v:'300 u/h' },
          { k:'能耗', v:'≤ 0.8 kWh/u' },
          { k:'通讯', v:'Modbus / OPC UA' }
        ],
        cases:[
          { id:1, name:'东南亚大型工厂', desc:'三线并联，日产能提升 35%，良率提升 2.1%。' },
          { id:2, name:'华东示范项目', desc:'对接MES，远程运维与预警联动。' }
        ]
      },
      2: {
        name:'经典系列 S2',
        images:['https://img.yzcdn.cn/vant/cat.jpeg'],
        video:'https://vjs.zencdn.net/v/oceans.mp4',
        specs:[ { k:'额定功率', v:'30 kW' }, { k:'通讯', v:'Modbus' } ],
        cases:[ { id:1, name:'华南制造基地', desc:'稳定运行 5 年，MTBF 提升 18%。' } ]
      },
      3: {
        name:'创新系列 X3',
        images:['https://img.yzcdn.cn/vant/apple-1.jpg'],
        video:'https://vjs.zencdn.net/v/oceans.mp4',
        specs:[ { k:'AI 联控', v:'支持' }, { k:'远程维护', v:'支持' } ],
        cases:[ { id:1, name:'西南示范线', desc:'AI 辅助调优，能耗下降 12%。' } ]
      }
    }
    this.setData({ product: map[id] || { name:'设备详情', images:[], video:'', specs:[], cases:[] } })
  },
  contactSales(){
    wx.showActionSheet({
      itemList:['拨打电话 400-123-4567','在线沟通（占位）'],
      success(res){
        if(res.tapIndex===0){
          wx.makePhoneCall({ phoneNumber:'4001234567' })
        } else {
          wx.showToast({ title:'在线沟通即将开放', icon:'none' })
        }
      }
    })
  }
})