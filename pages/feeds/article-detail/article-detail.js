Page({
  data:{
    article:{ title:'', category:'', date:'', content:'' }
  },
  onLoad(query){
    const id = Number(query.id || 0)
    // 简易模拟：根据 id 构造内容
    const map = {
      1:{ title:'技术白皮书 | 工业设备远程运维最佳实践', category:'技术白皮书', date:'2025-12-20', content:'目录\n1. 架构综述\n2. 边缘节点部署\n3. 安全加固\n4. 监控与告警\n5. 成功案例' },
      2:{ title:'公司要闻 | 获评省级专精特新“小巨人”', category:'公司要闻', date:'2025-12-15', content:'我司凭借长期的技术积累与优秀的行业表现，荣获省级“专精特新小巨人”称号。' }
    }
    this.setData({ article: map[id] || { title:'文章不存在', category:'', date:'', content:'' } })
  }
})