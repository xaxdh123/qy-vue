import type { AjaxResult } from './data-contracts'
import request from './http-client'

class GetBingLogDetailsAPI {
  /**
   * No description
   *
   * @tags 系统权限接口
   * @name GetBingLogDetails
   * @summary 获取日志详情
   * @request POST:/getBingLogDetails
   */
  getBingLogDetails = (data: Record<string, any>, configs = {}) =>
    request<string, AjaxResult>({
      url: `/getBingLogDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
}

export default new GetBingLogDetailsAPI()
