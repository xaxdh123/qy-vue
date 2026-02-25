import request from '@/utils/request'

// 上传文件接口复写 因为接口文档中的 data 会变成params
export function submitProduce (query) {
  return request({
    url: '/design/submitProduce',
    method: 'post',
    data: query,
    timeout:400000
  })
}