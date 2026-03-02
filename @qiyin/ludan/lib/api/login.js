import request from '../utils/request'

// 登录方法
export function login({username, password, code, uuid}) {
  const data = {
    username,
    password,
    code,
    uuid
  }
  return request({
    url: '/permission-api/login',
    headers: {
      isToken: false
    },
    method: 'post',
    data
  })
}

// 登录方法
export function wxConfig(query) {
  return request({
    url: '/wxConfig',
    headers: {
      isToken: false
    },
    method: 'get',
    params: query
  })
}

export function qwLogin(query) {
  return request({
    url: '/qwLoginV2',
    headers: {
      isToken: false
    },
    method: 'get'
  })
}
export function qwLogin3(query) {
  return request({
    url: '/qwLoginV3',
    headers: {
      isToken: false
    },
    method: 'get',
    params: query
  })
}

export function loginWx(data) {
  return request({
    url: '/loginWx',
    headers: {
      isToken: false
    },
    method: 'post',
    data
  })
}

// 注册方法
export function register(data) {
  return request({
    url: '/register',
    headers: {
      isToken: false
    },
    method: 'post',
    data
  })
}

// 获取用户详细信息
export function getInfo() {
  return request({
    url: '/getInfoV2',
    method: 'get'
  })
}

// 退出方法
export function logout() {
  return request({
    url: '/logout',
    method: 'post'
  })
}

// 获取验证码
export function getCodeImg() {
  return request({
    url: '/permission-api/captchaImage',
    headers: {
      isToken: false
    },
    method: 'get',
    timeout: 20000
  })
}
