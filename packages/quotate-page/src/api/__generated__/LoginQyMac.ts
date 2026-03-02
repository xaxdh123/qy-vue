import type { AjaxResult } from './data-contracts'
import request from './http-client'

class LoginQyMacAPI {
  /**
   * No description
   *
   * @tags 系统权限接口
   * @name LoginQyMac
   * @summary 登录根据Mac
   * @request GET:/loginQyMac
   */
  loginQyMac = (
    query: {
      mac: string
    },
    configs = {}
  ) =>
    request<string, AjaxResult>({
      url: `/loginQyMac`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new LoginQyMacAPI()
