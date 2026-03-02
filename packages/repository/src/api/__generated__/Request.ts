/* eslint-disable */
/* tslint:disable */

import type { BasePage, JsonNode } from './data-contracts'
import request from './http-client'

class RequestAPI {
  /**
   * No description
   *
   * @tags request-controller
   * @name Logout
   * @request POST:/request/logout
   */
  logout = () =>
    request<string, any>({
      url: `/request/logout`,
      method: 'POST'
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetRepositoryList
   * @summary 获取仓储数据列表
   * @request POST:/request/getRepositoryList
   */
  getRepositoryList = (data: BasePage) =>
    request<JsonNode, any>({
      url: `/request/getRepositoryList`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetMaterialList
   * @summary 获取sku列表
   * @request POST:/request/getMaterialList
   */
  getMaterialList = (data: BasePage) =>
    request<JsonNode, any>({
      url: `/request/getMaterialList`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetRouters
   * @request GET:/request/getRouters
   */
  getRouters = () =>
    request<string, any>({
      url: `/request/getRouters`,
      method: 'GET'
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetInfo
   * @request GET:/request/getInfo
   */
  getInfo = () =>
    request<string, any>({
      url: `/request/getInfo`,
      method: 'GET'
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name ExportExcel
   * @request GET:/request/exportExcelTemplate
   */
  exportExcel = () =>
    request<void, any>({
      url: `/request/exportExcelTemplate`,
      method: 'GET'
    })
}

export default new RequestAPI()
