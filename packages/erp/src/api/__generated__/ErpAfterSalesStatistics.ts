import type {
  CustomerQo,
  ErpAfterSalesStatistics,
  ErpAfterSalesStatisticsQo,
  RCustomerHistoryVo,
  RErpAfterSalesStatistics,
  RObject,
  RString
} from './data-contracts'
import request from './http-client'

class ErpAfterSalesStatisticsAPI {
  /**
   * No description
   *
   * @tags 店铺信息
   * @name Update
   * @request POST:/erpAfterSalesStatistics/update
   */
  update = (data: ErpAfterSalesStatistics, configs = {}) =>
    request<RObject, any>({
      url: `/erpAfterSalesStatistics/update`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 店铺信息
   * @name SyncAfterSalesByFlow
   * @request POST:/erpAfterSalesStatistics/syncAfterSalesByFlow
   */
  syncAfterSalesByFlow = (data: ErpAfterSalesStatisticsQo, configs = {}) =>
    request<RObject, any>({
      url: `/erpAfterSalesStatistics/syncAfterSalesByFlow`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 店铺信息
   * @name GetPage
   * @request POST:/erpAfterSalesStatistics/page
   */
  getPage = (data: ErpAfterSalesStatisticsQo, configs = {}) =>
    request<RObject, any>({
      url: `/erpAfterSalesStatistics/page`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 店铺信息
   * @name GetS3OrderByCustomer
   * @summary 获取前10条订单(包含生产单数据)
   * @request POST:/erpAfterSalesStatistics/getS3OrderByCustomer
   */
  getS3OrderByCustomer = (data: CustomerQo, configs = {}) =>
    request<RObject, any>({
      url: `/erpAfterSalesStatistics/getS3OrderByCustomer`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 店铺信息
   * @name GetCustomerHistory
   * @summary 获取客户历史订单数据
   * @request POST:/erpAfterSalesStatistics/getCustomerHistory
   */
  getCustomerHistory = (data: CustomerQo, configs = {}) =>
    request<RCustomerHistoryVo, any>({
      url: `/erpAfterSalesStatistics/getCustomerHistory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 店铺信息
   * @name Delete
   * @request POST:/erpAfterSalesStatistics/delete
   */
  delete = (data: string[], configs = {}) =>
    request<RObject, any>({
      url: `/erpAfterSalesStatistics/delete`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 店铺信息
   * @name Add
   * @request POST:/erpAfterSalesStatistics/add
   */
  add = (data: ErpAfterSalesStatistics, configs = {}) =>
    request<RObject, any>({
      url: `/erpAfterSalesStatistics/add`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 店铺信息
   * @name GetPhoneById
   * @request GET:/erpAfterSalesStatistics/getPhoneById
   */
  getPhoneById = (
    query: {
      /** @format int64 */
      id: number
    },
    configs = {}
  ) =>
    request<RString, any>({
      url: `/erpAfterSalesStatistics/getPhoneById`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 店铺信息
   * @name GetById
   * @request GET:/erpAfterSalesStatistics/getById
   */
  getById = (
    query: {
      /** @format int64 */
      id: number
    },
    configs = {}
  ) =>
    request<RErpAfterSalesStatistics, any>({
      url: `/erpAfterSalesStatistics/getById`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new ErpAfterSalesStatisticsAPI()
