/* eslint-disable */
/* tslint:disable */

import type {
  JsonNode,
  RObject,
  RPageWmsPackSystemOrderVo,
  RWmsPackSystemOrderVo,
  WmsPackSystemOrder,
  WmsPackSystemOrderQo,
  WmsPackSystemOrderVo
} from './data-contracts'
import request from './http-client'

class PackSystemAPI {
  /**
   * No description
   *
   * @tags 系统单模块
   * @name UpdateWmsPack
   * @summary 修改系统单
   * @request POST:/packSystem/updateWmsPack
   */
  updateWmsPack = (data: WmsPackSystemOrderVo) =>
    request<RObject, any>({
      url: `/packSystem/updateWmsPack`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 系统单模块
   * @name ReceiveProductionOrder
   * @summary 新增系统单
   * @request POST:/packSystem/receiveProductionOrder
   */
  receiveProductionOrder = (data: JsonNode) =>
    request<RObject, any>({
      url: `/packSystem/receiveProductionOrder`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 系统单模块
   * @name GetPackSystemDetails
   * @summary 获取系统单详情
   * @request POST:/packSystem/getPackSystemDetails
   */
  getPackSystemDetails = (data: WmsPackSystemOrder) =>
    request<RWmsPackSystemOrderVo, any>({
      url: `/packSystem/getPackSystemDetails`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 系统单模块
   * @name GetList
   * @summary 获取系统单列表
   * @request POST:/packSystem/getList
   */
  getList = (data: WmsPackSystemOrderQo) =>
    request<RPageWmsPackSystemOrderVo, any>({
      url: `/packSystem/getList`,
      method: 'POST',
      data: data
    })
}

export default new PackSystemAPI()
