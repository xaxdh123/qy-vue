import type { AjaxResult, BasePage } from './data-contracts'
import request from './http-client'

class GetBinLogAPI {
  /**
   * No description
   *
   * @tags 系统权限接口
   * @name GetBinLog
   * @summary 获取日志
   * @request POST:/getBinLog
   */
  getBinLog = (data: BasePage, configs = {}) =>
    request<string, AjaxResult>({
      url: `/getBinLog`,
      method: 'POST',
      ...configs,
      data: data
    })
}

export default new GetBinLogAPI()
