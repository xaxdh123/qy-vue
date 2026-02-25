import type { ErpOutgoRecord, ErpOutgoRecordQo, RObject, RPageErpOutgoRecordVo } from './data-contracts'
import request from './http-client'

class OutgoRecordAPI {
  /**
   * No description
   *
   * @tags 外发记录
   * @name UpdateOutgoRecord
   * @summary 修改
   * @request POST:/outgoRecord/updateOutgoRecord
   */
  updateOutgoRecord = (data: ErpOutgoRecord, configs = {}) =>
    request<RObject, any>({
      url: `/outgoRecord/updateOutgoRecord`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 外发记录
   * @name UpdateBatchStatus
   * @summary 修改状态
   * @request POST:/outgoRecord/updateBatchStatus
   */
  updateBatchStatus = (data: number[], configs = {}) =>
    request<RObject, any>({
      url: `/outgoRecord/updateBatchStatus`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 外发记录
   * @name RecordExcel
   * @summary 点三sku导入模板
   * @request POST:/outgoRecord/recordExcel
   */
  recordExcel = (data: ErpOutgoRecordQo, configs = {}) =>
    request<RObject, any>({
      url: `/outgoRecord/recordExcel`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 外发记录
   * @name QuoteAmount
   * @summary 计算成本
   * @request POST:/outgoRecord/quoteAmount
   */
  quoteAmount = (data: Record<string, number[]>, configs = {}) =>
    request<RObject, any>({
      url: `/outgoRecord/quoteAmount`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 外发记录
   * @name GetOutgoRecordList
   * @summary 获取列表
   * @request POST:/outgoRecord/getOutgoRecordList
   */
  getOutgoRecordList = (data: ErpOutgoRecordQo, configs = {}) =>
    request<RPageErpOutgoRecordVo, any>({
      url: `/outgoRecord/getOutgoRecordList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 外发记录
   * @name GetOutgoMerchant
   * @summary 获取外发商列表
   * @request POST:/outgoRecord/getOutgoMerchant
   */
  getOutgoMerchant = (configs = {}) =>
    request<RObject, any>({
      url: `/outgoRecord/getOutgoMerchant`,
      method: 'POST',
      ...configs
    })
  /**
   * No description
   *
   * @tags 外发记录
   * @name Force
   * @summary 新增
   * @request POST:/outgoRecord/force
   */
  force = (data: ErpOutgoRecord, configs = {}) =>
    request<RObject, any>({
      url: `/outgoRecord/force`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 外发记录
   * @name DelOutgoRecord
   * @summary 删除
   * @request POST:/outgoRecord/delOutgoRecord
   */
  delOutgoRecord = (data: ErpOutgoRecord, configs = {}) =>
    request<RObject, any>({
      url: `/outgoRecord/delOutgoRecord`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 外发记录
   * @name Add
   * @summary 新增
   * @request POST:/outgoRecord/add
   */
  add = (data: ErpOutgoRecord, configs = {}) =>
    request<RObject, any>({
      url: `/outgoRecord/add`,
      method: 'POST',
      ...configs,
      data: data
    })
}

export default new OutgoRecordAPI()
