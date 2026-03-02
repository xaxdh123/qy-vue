import type { AjaxResult, BasePage } from './data-contracts'
import request from './http-client'

class GetUserByIdAPI {
  /**
   * No description
   *
   * @tags 系统权限接口
   * @name GetUserById
   * @request POST:/getUserById
   */
  getUserById = (data: BasePage, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/getUserById`,
      method: 'POST',
      ...configs,
      data: data
    })
}

export default new GetUserByIdAPI()
