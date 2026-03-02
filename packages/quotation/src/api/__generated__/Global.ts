import type {
  AjaxResult,
  ConfigInsertDTO,
  ConfigUpdateDTO,
  GlobalConfig,
  PriceGlobalCategoryDTO
} from './data-contracts'
import request from './http-client'

class GlobalAPI {
  /**
   * No description
   *
   * @tags 参数类型模块
   * @name UpdateConfig
   * @summary 编辑配置
   * @request POST:/global/update
   */
  updateConfig = (data: ConfigUpdateDTO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/global/update`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 参数类型模块
   * @name SaveConfig
   * @summary 新增配置
   * @request POST:/global/save
   */
  saveConfig = (data: ConfigInsertDTO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/global/save`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 参数类型模块
   * @name GetGlobalList
   * @summary 获取类型
   * @request POST:/global/getGlobalList
   */
  getGlobalList = (data: number[], configs = {}) =>
    request<GlobalConfig, AjaxResult>({
      url: `/global/getGlobalList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * @description 批量新增分类
   *
   * @tags global-category-controller
   * @name BatchSaveCategory
   * @request POST:/global/category/batch
   */
  batchSaveCategory = (data: PriceGlobalCategoryDTO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/global/category/batch`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 参数类型模块
   * @name GetConfigList
   * @summary 获取配置列表
   * @request GET:/global/list
   */
  getConfigList = (
    query?: {
      /** @format int32 */
      num?: number
    },
    configs = {}
  ) =>
    request<AjaxResult, AjaxResult>({
      url: `/global/list`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 参数类型模块
   * @name GetConfig
   * @summary 获取属性类型列表
   * @request GET:/global/getConfig
   */
  getConfig = (
    query: {
      /**
       * 传入1
       * @format int32
       */
      num: number
    },
    configs = {}
  ) =>
    request<AjaxResult, AjaxResult>({
      url: `/global/getConfig`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 参数类型模块
   * @name GetCategoryList
   * @summary 获取配置分类列表
   * @request GET:/global/categoryList
   */
  getCategoryList = (configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/global/categoryList`,
      method: 'GET',
      ...configs
    })
}

export default new GlobalAPI()
