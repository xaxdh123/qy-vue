/* eslint-disable */
/* tslint:disable */

import type {
  RObject,
  RPageWmsPackProduceOrder,
  RWmsPackSystemOrderVo,
  WmsPackProduceOrder,
  WmsPackProduceOrderQo,
  WmsPackProduceOrderVo
} from './data-contracts'
import request from './http-client'

class PackProduceAPI {
  /**
   * No description
   *
   * @tags 生产单模块
   * @name UpdatePackProduce
   * @summary 更新系统单列表
   * @request POST:/packProduce/updatePackProduce
   */
  updatePackProduce = (data: WmsPackProduceOrderVo) =>
    request<RObject, any>({
      url: `/packProduce/updatePackProduce`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 生产单模块
   * @name GetPackProduceDetails
   * @summary 获取生产单详情
   * @request POST:/packProduce/getPackProduceDetails
   */
  getPackProduceDetails = (data: WmsPackProduceOrder) =>
    request<RWmsPackSystemOrderVo, any>({
      url: `/packProduce/getPackProduceDetails`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 生产单模块
   * @name GetList
   * @summary 获取系统单列表
   * @request POST:/packProduce/getList
   */
  getList = (data: WmsPackProduceOrderQo) =>
    request<RPageWmsPackProduceOrder, any>({
      url: `/packProduce/getList`,
      method: 'POST',
      data: data
    })
}

export default new PackProduceAPI()
