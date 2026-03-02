import type { JsonNode } from './data-contracts'
import request from './http-client'

class GlobalAPI {
  /**
   * No description
   *
   * @tags config-api-controller
   * @name GetConfig
   * @summary 获取下拉列表配置(1:类型，2：单位)
   * @request GET:/global/getConfig
   */
  getConfig = (
    query: {
      /** @format int32 */
      num: number
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/global/getConfig`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new GlobalAPI()
