import type { AjaxResult, UserQueryDTO, UserVO } from './data-contracts'
import request from './http-client'

class ListByConditionAPI {
  /**
   * No description
   *
   * @tags 系统权限接口
   * @name ListByCondition
   * @request POST:/listByCondition
   */
  listByCondition = (data: UserQueryDTO, configs = {}) =>
    request<UserVO[], AjaxResult>({
      url: `/listByCondition`,
      method: 'POST',
      ...configs,
      data: data
    })
}

export default new ListByConditionAPI()
