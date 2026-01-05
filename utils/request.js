// 统一请求封装 - 微信小程序版本
// 自动携带 token 和统一错误处理

// 🔥 重要：小程序开发工具无法访问 localhost
// 需要使用局域网 IP 或完整 URL
// 方案 1：使用 /api 走小程序代理（需要配置代理）
// 方案 2：使用完整 URL http://192.168.x.xxx:3000（推荐开发阶段）
// 
// 开发阶段：改为你电脑的局域网 IP，比如 http://192.168.1.100:3000
// 生产阶段：改为后端服务器的真实地址

// let BASE_URL = '/api' // 方案1：走小程序代理
let BASE_URL = 'http://192.168.16.245:5666/api' // 方案2：直连局域网 IP（开发用，请改为你的IP）

// 🔧 动态设置 BASE_URL 的方法（用于开发/测试切换）
export function setBaseURL(url) {
  BASE_URL = url
  console.log('[Request] BASE_URL 已更新为:', BASE_URL)
}

// 🔧 获取当前 BASE_URL
export function getBaseURL() {
  return BASE_URL
}

const DEFAULT_TOKEN = 'mock-token'

/**
 * 获取当前 token
 */
function getToken() {
  try {
    return wx.getStorageSync('token') || DEFAULT_TOKEN
  } catch (e) {
    console.warn('[Request] 获取 token 失败，使用默认值', e)
    return DEFAULT_TOKEN
  }
}

/**
 * 统一请求客户端
 * @param {Object} options - 请求配置
 * @param {string} options.url - 请求路径（相对路径，会自动拼接 baseURL；或完整 URL）
 * @param {string} options.method - 请求方法 GET/POST/PUT/DELETE
 * @param {Object} options.data - 请求数据
 * @param {Object} options.header - 额外请求头
 * @returns {Promise}
 */
export function request(options = {}) {
  const {
    url = '',
    method = 'GET',
    data = {},
    header = {},
  } = options

  const token = getToken()
  const fullUrl = url.startsWith('http') ? url : `${BASE_URL}${url}`

  console.log(`[Request] ${method} ${fullUrl}`)

  return new Promise((resolve, reject) => {
    wx.request({
      url: fullUrl,
      method,
      data,
      header: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        ...header,
      },
      success: (res) => {
        console.log(`[Request] ✅ ${method} ${fullUrl}`, res.data)
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(res.data)
        } else {
          console.error('[Request] ❌ 请求失败', fullUrl, res)
          reject(new Error(`请求失败: ${res.statusCode}`))
        }
      },
      fail: (err) => {
        console.error('[Request] ❌ 网络错误', fullUrl, err)
        console.error('[Request] 💡 提示：如果无法连接，请检查：')
        console.error('  1. BASE_URL 是否正确（应该是 http://你的局域网IP:3000/api）')
        console.error('  2. 后端 Mock 服务是否启动')
        console.error('  3. 防火墙是否阻止了连接')
        console.error('  4. 小程序开发工具是否配置了代理')
        reject(err)
      },
    })
  })
}

/**
 * GET 请求快捷方法
 */
export function get(url, data = {}) {
  return request({ url, method: 'GET', data })
}

/**
 * POST 请求快捷方法
 */
export function post(url, data = {}) {
  return request({ url, method: 'POST', data })
}

/**
 * PUT 请求快捷方法
 */
export function put(url, data = {}) {
  return request({ url, method: 'PUT', data })
}

/**
 * DELETE 请求快捷方法
 */
export function del(url, data = {}) {
  return request({ url, method: 'DELETE', data })
}

/**
 * 设置 token
 */
export function setToken(token) {
  try {
    wx.setStorageSync('token', token)
  } catch (e) {
    console.error('[Request] 设置 token 失败', e)
  }
}

/**
 * 清除 token
 */
export function clearToken() {
  try {
    wx.removeStorageSync('token')
  } catch (e) {
    console.error('[Request] 清除 token 失败', e)
  }
}

export default {
  request,
  get,
  post,
  put,
  del,
  setToken,
  clearToken,
}
