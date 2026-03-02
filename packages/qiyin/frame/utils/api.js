import request from './request'

export const getConfig = ({ num }) => {
  return request({
    url: '/global/getConfig?num=' + num,
    method: 'get'
  })
}