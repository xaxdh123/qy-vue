import request from '@/utils/request'

export const getConfig = ({ num }) => {
  return request({
    url: '/global/getConfig?num=' + num,
    method: 'get'
  })
}

export const getMarketConfig = (num) => {
  return request({
    url: '/admin/global/getConfig?num=' + num,
    method: 'get'
  })
}

export const craftDetails = (code) => {
  return request({
    url: '/craft/craftDetails',
    method: 'post',
    data: {
      code
    }
  })
}

export const getProductDetails = (code) => {
  return request({
    url: '/product/getProductDetails',
    method: 'post',
    data: {
      code
    }
  })
}
