import type { ErpInvoiceData, ErpInvoiceDataBatchDTO, ErpInvoicePageDTO, RObject } from './data-contracts'
import request from './http-client'

class InvoiceAPI {
  /**
   * No description
   *
   * @tags 开票信息
   * @name UpdateData
   * @summary 批量新增
   * @request POST:/invoice/updateData
   */
  updateData = (data: ErpInvoiceData[], configs = {}) =>
    request<RObject, any>({
      url: `/invoice/updateData`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 开票信息
   * @name SaveData
   * @summary 批量新增
   * @request POST:/invoice/saveData
   */
  saveData = (data: ErpInvoiceDataBatchDTO, configs = {}) =>
    request<RObject, any>({
      url: `/invoice/saveData`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 开票信息
   * @name GetInvoicePage
   * @summary 获取开票信息列表
   * @request POST:/invoice/page
   */
  getInvoicePage = (data: ErpInvoicePageDTO, configs = {}) =>
    request<RObject, any>({
      url: `/invoice/page`,
      method: 'POST',
      ...configs,
      data: data
    })
}

export default new InvoiceAPI()
