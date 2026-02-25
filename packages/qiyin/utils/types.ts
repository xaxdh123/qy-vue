export const isEmpty = (val: any) =>
  (!val && val !== 0) ||
  (Array.isArray(val) && val.length === 0) ||
  (Object.prototype.toString.apply(val) === '[object Object]' &&
    !Object.keys(val).length)

export const isObject = (val: any) =>
  Object.prototype.toString.apply(val) === '[object Object]'

export const isFunction = (val: any): val is Function =>
  typeof val === 'function'

  export const isNumber = (val: any): val is Function =>
  typeof val === 'number' && !isNaN(val)