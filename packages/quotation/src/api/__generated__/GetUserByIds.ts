import type { AjaxResult, JsonNode } from './data-contracts'
import request from './http-client'

class GetUserByIdsAPI {
  /**
   * No description
   *
   * @tags 系统权限接口
   * @name GetUserByIds
   * @request POST:/getUserByIds
   */
  getUserByIds = (data: number[], configs = {}) =>
    request<JsonNode, AjaxResult>({
      url: `/getUserByIds`,
      method: 'POST',
      ...configs,
      data: data
    })
}

export default new GetUserByIdsAPI()
