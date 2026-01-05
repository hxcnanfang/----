# 小程序网络请求配置指南

**问题**：小程序开发工具无法访问 `localhost`  
**原因**：小程序开发工具使用的是微信的沙箱环境，不能直接访问本地 localhost  
**解决方案**：使用局域网 IP 或配置代理

---

## 🚨 常见错误症状

```
[Request] ❌ 网络错误 
failed to invoke request sync api with error message:
小程序不支持访问 localhost
```

或者

```
[Request] ❌ 网络错误
网络连接失败
```

---

## ✅ 解决方案

### 方案 1：使用局域网 IP（推荐开发阶段）

#### 步骤 1：查询电脑局域网 IP

**Windows**：
```powershell
ipconfig
```

查找 `IPv4 地址`，通常是 `192.168.x.xxx` 或 `10.0.x.xxx`

**示例输出**：
```
以太网适配器:
IPv4 地址: 192.168.1.100
```

#### 步骤 2：修改小程序代码中的 BASE_URL

**文件**：[utils/request.js](../utils/request.js)  
**第 10 行**：

```javascript
// ❌ 改前（无法访问）
let BASE_URL = '/api'

// ✅ 改后（使用你的局域网 IP）
let BASE_URL = 'http://192.168.1.100:3000/api'
// 记得替换 192.168.1.100 为你电脑的实际 IP
```

#### 步骤 3：启动后端 Mock 服务

确保你的后端 Mock 服务在 `http://192.168.1.100:3000` 启动

```bash
# 如果用 Node.js Express
npm start

# 如果用其他框架，确保监听在 0.0.0.0:3000 或你的局域网 IP
```

#### 步骤 4：确认防火墙允许连接

如果还无法连接，检查 Windows 防火墙：

```powershell
# 查看防火墙状态
netsh advfirewall show allprofiles

# 允许特定端口（如果需要）
netsh advfirewall firewall add rule name="Allow 3000" dir=in action=allow protocol=tcp localport=3000
```

#### 步骤 5：在小程序开发工具中测试

在小程序开发者工具的 Console 中：

```javascript
// 查看当前 BASE_URL
console.log(require('../../utils/request').getBaseURL())

// 手动发起请求测试
const { get } = require('../../utils/request')
get('/homepage/focus/list').then(res => {
  console.log('✅ 请求成功！', res)
}).catch(err => {
  console.error('❌ 请求失败', err)
})
```

---

### 方案 2：使用小程序开发工具的代理

#### 步骤 1：配置小程序代理

打开微信开发者工具 → **设置** → **代理设置**

```
代理地址：192.168.1.100
代理端口：3000
```

或者创建一个 `project.config.json` 配置：

```json
{
  "miniprogramRoot": "miniprogram/",
  "projectname": "金路生活",
  "setting": {
    "urlCheck": false,
    "es6": true,
    "postcss": true
  },
  "condition": {
    "search": {
      "current": -1,
      "list": []
    },
    "conversation": {
      "current": -1,
      "list": []
    },
    "plugin": {
      "current": -1,
      "list": []
    },
    "game": {
      "current": -1,
      "list": []
    },
    "miniprogram": {
      "current": -1,
      "list": []
    }
  }
}
```

#### 步骤 2：修改小程序代码

使用相对路径 `/api`，由代理转发：

```javascript
let BASE_URL = '/api'
```

---

### 方案 3：在启动 Mock 服务时指定 Host

如果后端框架支持，用 `--host` 参数启动服务：

```bash
# Express + nodemon
npx nodemon --host 0.0.0.0 app.js

# Vite
npm run dev -- --host 0.0.0.0

# 其他框架
你的启动命令 --host 0.0.0.0
```

这样服务会监听所有网卡（包括局域网 IP）。

---

## 🧪 调试步骤

### 步骤 1：验证局域网 IP 可达性

**Windows**：
```powershell
# 测试能否 ping 到电脑（如果防火墙允许）
ping 192.168.1.100

# 测试 3000 端口是否开放
Test-NetConnection -ComputerName 192.168.1.100 -Port 3000
```

预期输出：
```
ComputerName: 192.168.1.100
RemotePort: 3000
TcpTestSucceeded: True
```

### 步骤 2：在浏览器测试

打开电脑上的浏览器，访问：

```
http://192.168.1.100:3000/api/homepage/focus/list
```

应该能看到 Mock 数据返回。

### 步骤 3：查看小程序请求日志

在微信开发者工具的 **Console** 中查看：

```javascript
[Request] GET http://192.168.1.100:3000/api/homepage/focus/list
[Request] ✅ GET http://192.168.1.100:3000/api/homepage/focus/list {...data...}
```

如果看到 `✅`，说明请求成功！

---

## 📋 常见问题排查

| 症状 | 原因 | 解决方案 |
|------|------|---------|
| **网络连接失败** | 后端服务未启动 | 检查 `npm start` 是否成功 |
| **连接超时** | 防火墙阻止 | 允许 3000 端口通过防火墙 |
| **404 错误** | 接口路径错误 | 检查 BASE_URL 和接口路径 |
| **跨域错误** | 后端未配置 CORS | 后端添加 CORS 中间件 |
| **SSL 证书错误** | 使用了 HTTPS | 开发环境改用 HTTP |

---

## 🔄 生产环境切换

开发完成后，需要改为生产环境：

```javascript
// ❌ 开发环境
let BASE_URL = 'http://192.168.1.100:3000/api'

// ✅ 生产环境
let BASE_URL = 'https://api.yourserver.com/api'
```

或者根据环境动态设置：

```javascript
// 根据小程序开发版/体验版/正式版切换
const accountInfo = wx.getAccountInfoSync()
const isProduction = accountInfo.miniProgram.envVersion === 'release'

let BASE_URL = isProduction 
  ? 'https://api.yourserver.com/api'
  : 'http://192.168.1.100:3000/api'

console.log('[Request] 环境:', isProduction ? '生产' : '开发', 'BASE_URL:', BASE_URL)
```

---

## 📝 快速参考

### 修改 BASE_URL

**文件**：`utils/request.js` 第 10 行

```javascript
// 开发环境（局域网 IP）
let BASE_URL = 'http://192.168.1.100:3000/api'

// 或生产环境（真实服务器）
let BASE_URL = 'https://api.yourserver.com/api'
```

### 动态切换 BASE_URL

在小程序任何地方调用：

```javascript
import { setBaseURL } from '../../utils/request'

// 切换到测试环境
setBaseURL('http://192.168.1.100:3000/api')

// 切换到生产环境
setBaseURL('https://api.yourserver.com/api')

// 之后的请求会使用新的 BASE_URL
```

### 查看当前 BASE_URL

```javascript
import { getBaseURL } from '../../utils/request'

console.log('当前 BASE_URL:', getBaseURL())
```

---

## ✅ 验证清单

- [ ] ✅ 查询了电脑局域网 IP（`ipconfig`）
- [ ] ✅ 修改了 `utils/request.js` 中的 BASE_URL
- [ ] ✅ 启动了后端 Mock 服务（`npm start`）
- [ ] ✅ 在浏览器中可以访问 `http://你的IP:3000/api/homepage/focus/list`
- [ ] ✅ 防火墙允许 3000 端口
- [ ] ✅ 在小程序开发工具中能看到请求日志 `[Request] ✅`
- [ ] ✅ 首页能显示轮播图数据

---

## 🆘 如果仍无法连接

### 1. 检查服务是否真的在运行

```powershell
# 查看 3000 端口监听情况
netstat -ano | findstr :3000

# 输出示例
TCP    0.0.0.0:3000    0.0.0.0:0    LISTENING    12345
```

### 2. 手动访问服务

在电脑浏览器中直接访问：

```
http://192.168.1.100:3000/api/homepage/focus/list
```

如果浏览器能访问，说明服务正常。

### 3. 检查小程序请求日志

小程序 Console 中查看完整错误信息，通常会显示：

```
[Request] ❌ 网络错误 http://192.168.1.100:3000/api/homepage/focus/list
Error: Error: net::ERR_NAME_NOT_RESOLVED
```

### 4. 询问 GPT 或提供完整的错误信息

当提问时，请提供：
- 电脑的 IP 地址：`ipconfig` 输出
- 后端启动日志：服务是否真的启动了
- 浏览器访问结果：直接访问 URL 的结果
- 小程序的完整错误信息

---

**文档日期**：2026年1月3日  
**相关文件**：[utils/request.js](../utils/request.js)
