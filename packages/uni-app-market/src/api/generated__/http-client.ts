import { blobValidate, tansParams } from '@/utils/ruoyi'

const request = (options) => {
  // 在这里可以对请求头进行一些设置
  // 例如：
  // options.header = {
  //      "Content-Type": "application/x-www-form-urlencoded"
  // }

  const baseUrl = 'https://xclc-admin.inklinking.com/market-api'

  // const baseUrl = 'https://private.inklinking.com:60001/market-api'
  // 五星: "https://admin.wzhxky.com/market-api",
  // 心触礼创: "https://xclc.inklinking.com/market-api",
  // http://192.168.22.119:31800
  if (options.method.toLowerCase() === 'get' && options.params) {
    let url = options.url + '?' + tansParams(options.params)
    url = url.slice(0, -1)
    options.params = {}
    options.url = url
  }
  options.headers = {}

  options.headers['Content-Type'] = 'application/json'
  options.headers['App-Auth'] = uni.getStorageSync('token') || ''

  return new Promise((resolve, reject) => {
    uni
      .request({
        url: baseUrl + options.url || '',
        method: options.method || 'GET',
        data: options.data,
        header: options.headers
      })
      .then((response) => {
        const { data, msg } = response.data as any
        const code = response.data.code || 200

        if (code === 401) {
          uni.showModal({
            title: '提示',
            content: '用户未登录，或者登录状态已过期',
            success: function (res) {
              uni.removeStorageSync('token')
              if (res.confirm) {
                uni.navigateTo({
                  url: '/pages/login/index'
                })
              } else if (res.cancel) {
                console.log('用户点击取消')
              }
            }
          })
          throw new Error('用户未登录，或者登录状态已过期')
        } else if (code === 500) {
          setTimeout(() => {
            uni.showToast({
              title: msg,
              icon: 'none',
              duration: 2000
            })
          }, 100)
          throw new Error(msg)
        } else if (code !== 200 && code !== 406) {
          setTimeout(() => {
            uni.showToast({
              title: msg,
              icon: 'none',
              duration: 2000
            })
          }, 100)

          throw new Error(msg)
        } else {
          resolve(response.data)
        }
      })
      .catch((error) => {
        let { message } = error
        if (message === 'Network Error') {
          message = '后端接口连接异常'
        } else if (message.includes('timeout')) {
          message = '系统接口请求超时'
        } else if (message.includes('Request failed with status code')) {
          message = '系统接口' + message.substr(message.length - 3) + '异常'
        } else {
          message = '发生未知错误'
        }
        // uni.showToast({
        //   title: message,
        //   icon: 'error',
        //   duration: 3000
        // })
        return reject(error)
      })
  })
}

export default request
