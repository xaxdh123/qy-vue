import request from '@/utils/request'

import { parseStrEmpty } from '@/utils/ruoyi'

export function orderList (query) {
  return request({
    method: 'get',
    url: 'orderMain/list',
    params: query,
    product: true
  })
}

export function orderMainDetail (query) {
  return request({
    method: 'get',
    url: 'orderMain/details',
    params: query,
    product: true
  })
}

export function getProductByOrderNo (query) {
  return request({
    method: 'get',
    url: 'orderProduct/getProductByOrderNo',
    params: query,
    product: true
  })
}
