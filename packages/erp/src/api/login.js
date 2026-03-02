import request from '@/utils/request'

// 登录方法
export function login (username, password, code, uuid) {
  const data = {
    username,
    password,
    code,
    uuid
  }
  return request({
    url: '/request/login',
    headers: {
      isToken: false
    },
    method: 'post',
    data
  })
}

// 注册方法
export function register (data) {
  return request({
    url: '/request/register',
    headers: {
      isToken: false
    },
    method: 'post',
    data
  })
}

// 获取用户详细信息
export function getInfo () {
  return request({
    url: '/request/getInfo',
    method: 'get'
  })
}

// 退出方法
export function logout () {
  return request({
    url: '/request/logout',
    method: 'post'
  })
}

// 获取验证码
export function getCodeImg () {
  return request({
    url: '/request/captchaImage',
    headers: {
      isToken: false
    },
    method: 'get',
    timeout: 20000
  })
}
// 获取用户店铺
export function getUserShops() {
  return request({
    url: '/shop/getUserShops',
    method: 'get'
  })
}
// 获取店铺列表
export function getErpShopList(data) {
  return request({
    url: '/shop/getErpShopList',
    method: 'post',
    data
  })
}

