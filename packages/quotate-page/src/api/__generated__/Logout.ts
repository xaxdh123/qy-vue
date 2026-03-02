import type { AjaxResult } from './data-contracts'
import request from './http-client'

class LogoutAPI {
  /**
   * No description
   *
   * @tags 系统权限接口
   * @name Logout
   * @summary 退出登录
   * @request POST:/logout
   */
  logout = (configs = {}) =>
    request<string, AjaxResult>({
      url: `/logout`,
      method: 'POST',
      ...configs
    })
}

export default new LogoutAPI()
