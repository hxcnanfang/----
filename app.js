// app.js
App({
	globalData: {
		linkTrace: null,
	},

	onLaunch(options) {
		// 云开发初始化（需 2.2.3+ 基础库）
		if (!wx.cloud) {
			console.error('请使用 2.2.3 或以上的基础库以使用云能力')
		} else {
			wx.cloud.init({
				// env: '你的环境ID',
				traceUser: true
			})
		}

		this.collectLink(options, 'launch')
	},

	onShow(options) {
		this.collectLink(options, 'show')
	},

	collectLink(options = {}, phase = '') {
		const { scene = '', path = '', query = {}, referrerInfo = {} } = options
		const record = {
			phase,
			scene,
			path,
			query,
			referrerAppId: referrerInfo.appId || '',
			referrerExtra: referrerInfo.extraData || {},
			ts: Date.now(),
		}
		try { wx.setStorageSync('linkTrace', record) } catch (e) {}
		this.globalData.linkTrace = record
		console.log('[linkTrace]', record)
	},

	buildSharePath(basePath = '/pages/index/index', extra = {}) {
		const channel = this.globalData.linkTrace?.query?.channel || 'direct'
		const params = { channel, ...extra }
		const qs = Object.keys(params)
			.filter(k => params[k] !== undefined && params[k] !== null)
			.map(k => `${encodeURIComponent(k)}=${encodeURIComponent(params[k])}`)
			.join('&')
		return qs ? `${basePath}?${qs}` : basePath
	}
})
