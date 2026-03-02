import request from '@/utils/request'

// 获取路由
export const getRouters = () => {
  return request({
    url: '/getRoutersV2',
    method: 'get'
  })
}
