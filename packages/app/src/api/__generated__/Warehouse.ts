import type { BasePage, MarketWarehouse, RObject } from './data-contracts'
import request from './http-client'

class WarehouseAPI {
  /**
   * No description
   *
   * @tags 仓库后台配置
   * @name UpdateWarehouse
   * @summary 修改仓库
   * @request POST:/warehouse/update
   */
  updateWarehouse = (data: MarketWarehouse, configs = {}) =>
    request<RObject, any>({
      url: `/warehouse/update`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 仓库后台配置
   * @name AddWarehouse
   * @summary 添加仓库
   * @request POST:/warehouse/save
   */
  addWarehouse = (data: MarketWarehouse, configs = {}) =>
    request<RObject, any>({
      url: `/warehouse/save`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 仓库后台配置
   * @name GetWarehouseList
   * @summary 获取仓库列表
   * @request POST:/warehouse/list
   */
  getWarehouseList = (data: BasePage, configs = {}) =>
    request<RObject, any>({
      url: `/warehouse/list`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 仓库后台配置
   * @name DeleteWarehouse
   * @summary 删除仓库
   * @request POST:/warehouse/delete
   */
  deleteWarehouse = (data: number[], configs = {}) =>
    request<RObject, any>({
      url: `/warehouse/delete`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 仓库后台配置
   * @name GetWarehouseById
   * @summary 获取仓库详情
   * @request GET:/warehouse/detail
   */
  getWarehouseById = (
    query: {
      /** @format int64 */
      id: number
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/warehouse/detail`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new WarehouseAPI()
