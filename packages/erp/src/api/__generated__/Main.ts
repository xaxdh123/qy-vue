import type { RObject } from './data-contracts'
import request from './http-client'

class MainAPI {
  /**
   * No description
   *
   * @tags erp货品属性模块
   * @name GetProductAttr
   * @summary 获取货品属性
   * @request POST:/main/getProductAttr
   */
  getProductAttr = (data: string[], configs = {}) =>
    request<RObject, any>({
      url: `/main/getProductAttr`,
      method: 'POST',
      ...configs,
      data: data
    })
}

export default new MainAPI()
