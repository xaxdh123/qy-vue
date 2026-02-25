import type { ProduceFlowOrderExpress, ProduceFlowOrderExpressQo, RObject } from './data-contracts'
import request from './http-client'

class ExpressAPI {
  /**
   * No description
   *
   * @tags produce-flow-order-express-controller
   * @name Update
   * @request POST:/express/update
   */
  update = (data: ProduceFlowOrderExpress, configs = {}) =>
    request<RObject, any>({
      url: `/express/update`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags produce-flow-order-express-controller
   * @name Delete
   * @request POST:/express/delete
   */
  delete = (data: string[], configs = {}) =>
    request<RObject, any>({
      url: `/express/delete`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags produce-flow-order-express-controller
   * @name Add
   * @request POST:/express/add
   */
  add = (data: ProduceFlowOrderExpress, configs = {}) =>
    request<RObject, any>({
      url: `/express/add`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags produce-flow-order-express-controller
   * @name GetPage
   * @request GET:/express/getPage
   */
  getPage = (
    query: {
      qo: ProduceFlowOrderExpressQo
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/express/getPage`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags produce-flow-order-express-controller
   * @name GetById
   * @request GET:/express/getById
   */
  getById = (
    query: {
      id: string
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/express/getById`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new ExpressAPI()
