import type { AjaxResult, GlobalConfig } from './data-contracts'
import request from './http-client'

class GlobalAPI {
  /**
   * No description
   *
   * @tags 全局配置模块
   * @name UpdateConfig
   * @request POST:/global/updateConfig
   */
  updateConfig = (data: GlobalConfig, configs = {}) =>
    request<AjaxResult, any>({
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
   * @request POST:/global/saveConfig
   */
  saveConfig = (data: GlobalConfig, configs = {}) =>
    request<AjaxResult, any>({
      url: `/global/saveConfig`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 全局配置模块
   * @name GetAllGlobal
   * @summary 获取所有的配置
   * @request POST:/global/getAllGlobal
   */
  getAllGlobal = (configs = {}) =>
    request<AjaxResult, any>({
      url: `/global/getAllGlobal`,
      method: 'POST',
      ...configs
    })
  /**
   * No description
   *
   * @tags 全局配置模块
   * @name GetConfig
   * @summary 获取下拉列表配置(1:类型，2：单位)
   * @request GET:/global/getConfig
   */
  getConfig = (
    query?: {
      /** @format int32 */
      num?: number
    },
    configs = {}
  ) =>
    request<AjaxResult, any>({
      url: `/global/getConfig`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 全局配置模块
   * @name GetConfigCate
   * @request GET:/global/getConfigCate
   */
  getConfigCate = (configs = {}) =>
    request<AjaxResult, any>({
      url: `/global/getConfigCate`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 全局配置模块
   * @name GetConfig1
   * @summary 获取下拉列表配置(1:类型，2：单位)
   * @request GET:/global/getConfig1
   */
  getConfig1 = (
    query?: {
      /** @format int32 */
      num?: number
    },
    configs = {}
  ) =>
    request<AjaxResult, any>({
      url: `/global/getConfig1`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 全局配置模块
   * @name GetAlpha
   * @summary 中文转首字母大写
   * @request GET:/global/getAlpha
   */
  getAlpha = (
    query: {
      name: string
    },
    configs = {}
  ) =>
    request<AjaxResult, any>({
      url: `/global/getAlpha`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new GlobalAPI()
