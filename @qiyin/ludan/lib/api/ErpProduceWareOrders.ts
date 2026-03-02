import type { ErpProduceWareOrders, RListErpProduceWareOrders, RObject } from './data-contracts'

import request from '../utils/request'

class ErpProduceWareOrdersAPI {
  /**
   * No description
   *
   * @tags 配货单模块
   * @name UpdateErpProduceWareOrders
   * @request POST:/erpProduceWareOrders/updateErpProduceWareOrders
   */
  updateErpProduceWareOrders = (data: ErpProduceWareOrders, configs = {}) =>
    request<RObject, any>({
      url: `/erpProduceWareOrders/updateErpProduceWareOrders`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 配货单模块
   * @name SaveErpProduceWareOrders
   * @request POST:/erpProduceWareOrders/saveErpProduceWareOrders
   */
  saveErpProduceWareOrders = (data: ErpProduceWareOrders, configs = {}) =>
    request<RObject, any>({
      url: `/erpProduceWareOrders/saveErpProduceWareOrders`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 配货单模块
   * @name DeleteWareOrders
   * @request POST:/erpProduceWareOrders/deleteWareOrders
   */
  deleteWareOrders = (data: string[], configs = {}) =>
    request<RObject, any>({
      url: `/erpProduceWareOrders/deleteWareOrders`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 配货单模块
   * @name GetWareOrderList
   * @request GET:/erpProduceWareOrders/getWareOrderList
   */
  getWareOrderList = (configs = {}) =>
    request<RListErpProduceWareOrders, any>({
      url: `/erpProduceWareOrders/getWareOrderList`,
      method: 'GET',
      ...configs
    })
}

export default new ErpProduceWareOrdersAPI()
