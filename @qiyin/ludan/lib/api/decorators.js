
import request from '../utils/request'

export function Controller (name) {
  return function (target) {
    if (name === undefined) name = target.name
    target.controller = name
  }
}

function createAction (request) {
  return function (path) {
    return function (target, name, descriptor) {
      if (path) name = path

      const { value } = descriptor

      descriptor.value = function (...args) {
        const params = value.length
          ? value.apply(target, args)
          : args.length
            ? args[0]
            : null
        const controller = target.constructor.controller
        const url = `${controller}/${name}`
        return request(url, params)
      }
    }
  }
}

export const Get = createAction((url, params) => {
  return request({
    method: 'get',
    url,
    params,
    product: true
  })
})

export const Post = createAction((url, data) => {
  return request({
    method: 'post',
    url,
    data,
    product: true,
    timeout: 1000 * 60
  })
})

export const Delete = createAction((url, data) => {
  return request({
    method: 'delete',
    url,
    data,
    product: true
  })
})
