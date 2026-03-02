import request from '@/utils/request'

// 查询参数详细
export function getAttrType (num) {
  return request({
    url: '/priceForm/getAttrType?num=' + num,
    method: 'get'
  })
}

// 远程查询所有属性列表
export function getAttributePage (data) {
  return request({
    url: '/priceForm/getAttributePage',
    method: 'post',
    data
  })
}

// 回显属性详情
export function getDetails (code) {
  return request({
    url: '/priceForm/getDetails?code=' + code,
    method: 'POST'
  })
}

// 查询表单详情信息
export function getFormAttr (code) {
  return request({
    url: '/priceForm/getFormAttr?code=' + code,
    method: 'get'
  })
}
