import request from '@qiyin/frame/utils/request'

// 获取路由
export const getRouters = () => {
  return request({
    url: '/request/getRouters',
    method: 'get'
  })
}
