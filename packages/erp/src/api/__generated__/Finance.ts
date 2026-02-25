import type {
  ErpFinanceRecordQO,
  ErpProduceFinanceOperating,
  ErpProduceFinanceRecords,
  RIPageErpProduceFinanceOperating,
  RLong,
  RObject
} from './data-contracts'
import request from './http-client'

class FinanceAPI {
  /**
   * No description
   *
   * @tags 店铺财务记录汇总管理
   * @name Update
   * @request POST:/finance/records/update
   */
  update = (data: ErpProduceFinanceRecords, configs = {}) =>
    request<RObject, any>({
      url: `/finance/records/update`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 店铺财务记录汇总管理
   * @name Add
   * @request POST:/finance/records/save
   */
  add = (data: ErpProduceFinanceRecords, configs = {}) =>
    request<RObject, any>({
      url: `/finance/records/save`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 店铺财务记录汇总管理
   * @name Page
   * @request POST:/finance/records/page
   */
  page = (data: ErpFinanceRecordQO, configs = {}) =>
    request<RObject, any>({
      url: `/finance/records/page`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 店铺财务记录汇总管理
   * @name Delete
   * @request POST:/finance/records/delete
   */
  delete = (data: number[], configs = {}) =>
    request<RObject, any>({
      url: `/finance/records/delete`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 运营费用明细管理
   * @name Update2
   * @request POST:/finance/operating/update
   * @originalName update
   * @duplicate
   */
  update2 = (data: ErpProduceFinanceOperating, configs = {}) =>
    request<RObject, any>({
      url: `/finance/operating/update`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 运营费用明细管理
   * @name Add2
   * @request POST:/finance/operating/save
   * @originalName add
   * @duplicate
   */
  add2 = (data: ErpProduceFinanceOperating, configs = {}) =>
    request<RLong, any>({
      url: `/finance/operating/save`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 运营费用明细管理
   * @name Page2
   * @request POST:/finance/operating/page
   * @originalName page
   * @duplicate
   */
  page2 = (data: ErpFinanceRecordQO, configs = {}) =>
    request<RIPageErpProduceFinanceOperating, any>({
      url: `/finance/operating/page`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 运营费用明细管理
   * @name Delete2
   * @request POST:/finance/operating/delete
   * @originalName delete
   * @duplicate
   */
  delete2 = (data: number[], configs = {}) =>
    request<RObject, any>({
      url: `/finance/operating/delete`,
      method: 'POST',
      ...configs,
      data: data
    })
}

export default new FinanceAPI()
