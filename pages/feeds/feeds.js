Page({
	data: {
		activeTab: 'news',
		newsList: [
			{ id: 1, title: '技术白皮书 | 工业设备远程运维最佳实践', category: '技术白皮书', date: '2025-12-20', excerpt: '解析远程诊断、边缘计算与安全加固的落地方法。', role: 'official', roleLabel: '官方' },
			{ id: 2, title: '公司要闻 | 获评省级专精特新“小巨人”', category: '公司要闻', date: '2025-12-15', excerpt: '创新能力与市场表现再获权威认可。', role: 'official', roleLabel: '官方' }
		],
		shipFeeds: [
			{ id: 1, customer: '华东某能源集团', model: 'X系列-400', dest: '越南胡志明市', date: '2025-12-22', type: 'image', cover: 'https://img.yzcdn.cn/vant/cat.jpeg', images: ['https://img.yzcdn.cn/vant/cat.jpeg','https://img.yzcdn.cn/vant/apple-1.jpg'], role: 'merchant', roleLabel: '认证商家' },
			{ id: 2, customer: '匿名客户', model: 'S系列-220', dest: '广东深圳', date: '2025-12-21', type: 'video', cover: 'https://img.yzcdn.cn/vant/apple-1.jpg', video: 'https://vjs.zencdn.net/v/oceans.mp4', role: 'user', roleLabel: '用户' }
		],
		eventList: [
			{ id: 1, title: '年度用户大会 · 深圳站', time: '2026-01-10 14:00', poster: 'https://img.yzcdn.cn/vant/apple-1.jpg', role: 'official', roleLabel: '官方' },
			{ id: 2, title: '新品发布会 · 线上直播', time: '2026-02-05 19:30', poster: 'https://img.yzcdn.cn/vant/cat.jpeg', role: 'official', roleLabel: '官方' }
		]
	},
	switchTab(e) {
		const key = e.currentTarget.dataset.key
		this.setData({ activeTab: key })
	},
	openArticle(e) {
		const id = e.currentTarget.dataset.id
		wx.navigateTo({ url: `/pages/feeds/article-detail/index?id=${id}` })
	},
	openEvent(e) {
		const id = e.currentTarget.dataset.id
		wx.navigateTo({ url: `/pages/feeds/event-detail/index?id=${id}` })
	},
	previewShipImage(e) {
		const current = e.currentTarget.dataset.src || e.currentTarget.src
		const urls = e.currentTarget.dataset.urls || []
		wx.previewImage({ current, urls: urls.length ? urls : [current] })
	},

	// 动作入口：咨询/去商城/看服务/看案例
	handleConsult() {
		wx.showModal({
			title: '联系顾问',
			content: '客服热线：400-123-4567\n工作时间：周一至周五 9:00-18:00',
			confirmText: '拨打电话',
			success(res){ if(res.confirm){ wx.makePhoneCall({ phoneNumber: '4001234567' }) } }
		})
	},
	goStoreTab(){ wx.switchTab({ url: '/pages/store/store' }) },
	goLife(){ wx.switchTab({ url: '/pages/life/life' }) }
})