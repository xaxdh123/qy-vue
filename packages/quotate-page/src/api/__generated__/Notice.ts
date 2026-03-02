import type { AjaxResult } from './data-contracts'
import request from './http-client'

class NoticeAPI {
  /**
   * No description
   *
   * @tags 系统权限接口
   * @name List
   * @request GET:/notice/list
   */
  list = (configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/notice/list`,
      method: 'GET',
      ...configs
    })
}

export default new NoticeAPI()
