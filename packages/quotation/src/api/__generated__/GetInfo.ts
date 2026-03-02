import type { AjaxResult } from './data-contracts'
import request from './http-client'

class GetInfoAPI {
  /**
   * No description
   *
   * @tags 系统权限接口
   * @name GetInfo
   * @summary 获取系统权限
   * @request GET:/getInfo
   */
  getInfo = (configs = {}) =>
    request<string, AjaxResult>({
      url: `/getInfo`,
      method: 'GET',
      ...configs
    })
}

export default new GetInfoAPI()
