const BASE_URL = 'http://localhost:8080'

const request = (url, options = {}) => {
  return new Promise((resolve, reject) => {
    const token = uni.getStorageSync('token')
    uni.request({
      url: BASE_URL + url,
      method: options.method || 'GET',
      data: options.data,
      header: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.header,
      },
      success: res => {
        if (res.data.code === 200) {
          resolve(res.data)
        } else if (res.data.code === 401) {
          uni.removeStorageSync('token')
          uni.reLaunch({ url: '/pages/login/index' })
          reject(res.data)
        } else {
          if (!options.silent) {
            uni.showToast({ title: res.data.message || '请求失败', icon: 'none' })
          }
          reject(res.data)
        }
      },
      fail: err => {
        if (!options.silent) {
          uni.showToast({ title: '网络错误', icon: 'none' })
        }
        reject(err)
      }
    })
  })
}

export const get = (url, params, options = {}) => {
  const query = params ? '?' + Object.entries(params).map(([k, v]) => `${k}=${v}`).join('&') : ''
  return request(url + query, options)
}

export const post = (url, data) => request(url, { method: 'POST', data })
export const put = (url, data) => request(url, { method: 'PUT', data })
export const del = (url) => request(url, { method: 'DELETE' })

export default { get, post, put, del }
