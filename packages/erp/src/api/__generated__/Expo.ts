import type { BasePage, ErpExpoUser, RObject } from './data-contracts'
import request from './http-client'

class ExpoAPI {
  /**
   * No description
   *
   * @tags erp展览模块
   * @name SaveErpExpoUser
   * @summary erp展览用户储存
   * @request POST:/expo/saveErpExpoUser
   */
  saveErpExpoUser = (data: ErpExpoUser, configs = {}) =>
    request<RObject, any>({
      url: `/expo/saveErpExpoUser`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags erp展览模块
   * @name GetUserPhoneNumber
   * @summary 获取展览用户电话
   * @request POST:/expo/getUserPhoneNumber
   */
  getUserPhoneNumber = (data: BasePage, configs = {}) =>
    request<RObject, any>({
      url: `/expo/getUserPhoneNumber`,
      method: 'POST',
      ...configs,
      data: data
    })
}

export default new ExpoAPI()
