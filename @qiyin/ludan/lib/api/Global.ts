import type { GlobalConfig, JsonNode, RObject } from './data-contracts'

import request from '../utils/request'

class GlobalAPI {
  /**
   * No description
   *
   * @tags 全局配置模块
   * @name UpdateConfig
   * @request POST:/global/updateConfig
   */
  updateConfig = (data: GlobalConfig, configs = {}) =>
    request<RObject, any>({
      url: `/global/updateConfig`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 全局配置模块
   * @name SaveConfig
   * @request GET:/global/saveConfig
   */
  saveConfig = (
    query: {
      key: string
      value: string
      category: string
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/global/saveConfig`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 全局配置模块
   * @name SaveConfig2
   * @request POST:/global/saveConfig
   * @originalName saveConfig
   * @duplicate
   */
  saveConfig2 = (data: GlobalConfig, configs = {}) =>
    request<RObject, any>({
      url: `/global/saveConfig`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 全局配置模块
   * @name GetErpConfig
   * @summary 获取下拉列表配置()
   * @request GET:/global/getErpConfig
   */
  getErpConfig = (
    query: {
      /** @format int32 */
      num: number
    },
    configs = {}
  ) =>
    request<GlobalConfig[], any>({
      url: `/global/getErpConfig`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 全局配置模块
   * @name GetConfig
   * @request GET:/global/getConfig
   */
  getConfig = (
    query: {
      /** @format int64 */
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
