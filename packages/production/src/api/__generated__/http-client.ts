import cache from '@/plugins/cache'
import useUserStore from '@/store/modules/user'
import { getToken, removeToken } from '@/utils/auth'
import errorCode from '@/utils/errorCode'
import { blobValidate, tansParams } from '@/utils/ruoyi'
import type { AxiosRequestConfig, AxiosResponse } from 'axios'
import axios from 'axios'
import { ElLoading, ElMessage, ElMessageBox } from 'element-plus'
import { saveAs } from 'file-saver'


interface AjaxResult {
  msg: string
  code: keyof typeof errorCode | 200 | 500
}

let downloadLoadingInstance: ReturnType<(typeof ElLoading)['service']>
// 是否显示重新登录
export const isRelogin = { show: false }
axios.defaults.headers.common['Content-Type'] = 'application/json;charset=utf-8'
// 创建axios实例
const service = axios.create({
  // axios中请求配置有baseURL选项，表示请求URL公共部分
  baseURL: (import.meta as any).env.VITE_APP_BASE_API,
  // 超时
  timeout: 1000 * 60 * 2
})
// request拦截器
service.interceptors.request.use(
  (config) => {
    config.headers = config.headers || {}
    // if (config.product && process.env.NODE_ENV !== 'production') config.baseURL = import.meta.env.VITE_APP_PRODUCT_API
    // 是否需要设置 token
    const isToken = (config.headers || {}).isToken === false
    // 是否需要防止数据重复提交
    const isRepeatSubmit = (config.headers || {}).repeatSubmit === false
    if (getToken() && !isToken) {
      config.headers.Authorization = 'Bearer ' + getToken() // 让每个请求携带自定义token 请根据实际情况自行修改
    }
    // get请求映射params参数
    if (config.params) {
      let url = config.url + '?' + tansParams(config.params)
      url = url.slice(0, -1)
      config.params = {}
      config.url = url
    }
    if (!isRepeatSubmit && (config.method === 'post' || config.method === 'put')) {
      const requestObj = {
        url: config.url,
        data: config.data instanceof Object ? JSON.stringify(config.data) : config.data,
        time: new Date().getTime()
      }
      try {
        const sessionObj = cache.session.getJSON('sessionObj')
        if (
          sessionObj === undefined ||
          sessionObj === null ||
          sessionObj === '' ||
          requestObj.url === '/permission-api/common/uploads'
        ) {
          cache.session.setJSON('sessionObj', requestObj)
        } else {
          const sUrl = sessionObj.url // 请求地址
          const sData = sessionObj.data // 请求数据
          const sTime = sessionObj.time // 请求时间
          const interval = 100 // 间隔时间(ms)，小于此时间视为重复提交
          if (sData === requestObj.data && requestObj.time - sTime < interval && sUrl === requestObj.url) {
            const message = '数据正在处理，请勿重复提交'
            console.warn(`[${sUrl}]: ` + message)
            return Promise.reject(new Error(message))
          } else {
            try {
              cache.session.setJSON('sessionObj', requestObj)
            } catch (e) {}
          }
        }
      } catch (e) {}
    }
    return config
  },
  (error) => {
    console.log(error)
    Promise.reject(error)
  }
)

// 响应拦截器
service.interceptors.response.use(
  (res: AxiosResponse<AjaxResult>) => {
    // 未设置状态码则默认成功状态
    const code = res.data.code || 200
    // 获取错误信息
    let msg
    if (code !== 200) {
      msg = res.data.msg || errorCode[code] || errorCode.default
    }
    // 二进制数据则直接返回
    if (res.request.responseType === 'blob' || res.request.responseType === 'arraybuffer') {
      return res.data
    }
    if (code === 401) {
      if (!isRelogin.show) {
        isRelogin.show = true
        ElMessageBox.confirm('登录状态已过期，您可以继续留在该页面，或者重新登录', '系统提示', {
          confirmButtonText: '重新登录',
          cancelButtonText: '取消',
          type: 'warning'
        })
          .then(() => {
            removeToken()
            isRelogin.show = false
            useUserStore()
              .logOut()
              .then(() => {
                location.href = '/index'
              })
          })
          .catch(() => {
            isRelogin.show = false
          })
      }
      throw new Error('无效的会话，或者会话已过期，请重新登录。')
    }else if(code === 3001){
        let flowProduceNo=msg.split(':')[1]
          // 使用 Element Plus 消息盒子提示，并引导用户操作
          ElMessageBox.confirm(
            `<div style="line-height:2;">${
              flowProduceNo.split(',').map(item => 
                `<span style="display:inline-block; margin-bottom: 8px;">
                  <span style="color:#e6a23c;font-weight:500;">${item}</span>
                  <a href="https://admin.qiyinbz.com/erp/paperManager/paperOrdersList?flowProduceNo=${item}" 
                    target="_blank"
                    style="color: #409EFF; text-decoration: underline; margin-left: 12px; font-size: 13px;">
                    前往 ERP 提交
                  </a>
                </span>`
              ).join('<br>')
            }</div>`,
            '【生产系统提醒】有订单未提交，请前往ERP系统操作',
            {
              confirmButtonText: '我知道了',
              dangerouslyUseHTMLString: true,
              showCancelButton: false,
              type: 'warning',
              customClass: 'custom-erp-messagebox'
            }
          )
      throw new Error(msg)
    } else if (code === 500) {
      ElMessage({
        message: msg,
        type: 'error'
      })
      throw new Error(msg)
    } else if (code !== 200) {
      ElMessage.error(msg)
      throw new Error(msg)
    } else {
      return Promise.resolve(res.data)
    }
  },
  (error) => {
    console.log('err' + error)
    let { message } = error
    if (message === 'Network Error') {
      message = '后端接口连接异常'
    } else if (message.includes('timeout')) {
      message = '系统接口请求超时'
    } else if (message.includes('Request failed with status code')) {
      message = '系统接口' + message.substr(message.length - 3) + '异常'
    }
    ElMessage({
      message,
      type: 'error',
      duration: 5 * 1000
    })
    return Promise.reject(error)
  }
)

// 通用下载方法
export function download(url: string, params: Record<string, string>, filename: string, config: AxiosRequestConfig) {
  downloadLoadingInstance = ElLoading.service({ text: '正在下载数据，请稍候', background: 'rgba(0, 0, 0, 0.7)' })
  return service
    .post(url, params, {
      transformRequest: [
        (params) => {
          return tansParams(params)
        }
      ],
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      responseType: 'blob',
      ...config
    })
    .then(async (data: any) => {
      const isLogin = await blobValidate(data)
      if (isLogin) {
        const blob = new Blob([data])
        saveAs(blob, filename)
      } else {
        const resText = await data.text()
        const rspObj = JSON.parse(resText)
        const errMsg = errorCode[rspObj.code as Exclude<AjaxResult['code'], 200>] || rspObj.msg || errorCode.default
        ElMessage.error(errMsg)
      }
      downloadLoadingInstance.close()
    })
    .catch((r) => {
      console.error(r)
      ElMessage.error('下载文件出现错误，请联系管理员！')
      downloadLoadingInstance.close()
    })
}

const request = <T = any, E = any>(config: AxiosRequestConfig): Promise<T> => {
  return service(config) as Promise<T>
}
export { service }
export default request
