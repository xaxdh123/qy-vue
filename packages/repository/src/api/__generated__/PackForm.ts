/* eslint-disable */
/* tslint:disable */

import type {
  RListString,
  RObject,
  RWmsPackSystemOrderVo,
  WmsPackProdPackForm,
  WmsPackProdPackFormQo
} from './data-contracts'
import request from './http-client'

class PackFormAPI {
  /**
   * No description
   *
   * @tags 发货单模块
   * @name UpdatePackForm
   * @summary 修改发货单
   * @request POST:/packForm/updatePackForm
   */
  updatePackForm = (data: WmsPackProdPackForm[]) =>
    request<RObject, any>({
      url: `/packForm/updatePackForm`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 发货单模块
   * @name SavePackForm
   * @summary 批量保存发货单
   * @request POST:/packForm/savePackForm
   */
  savePackForm = (data: WmsPackProdPackForm[]) =>
    request<RObject, any>({
      url: `/packForm/savePackForm`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 发货单模块
   * @name GetPostFormDetails
   * @summary 获取发货单详情
   * @request POST:/packForm/getPackFormDetails
   */
  getPostFormDetails = (data: WmsPackProdPackForm) =>
    request<RWmsPackSystemOrderVo, any>({
      url: `/packForm/getPackFormDetails`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 发货单模块
   * @name GetList
   * @summary 发货单列表
   * @request POST:/packForm/getList
   */
  getList = (data: WmsPackProdPackFormQo) =>
    request<RObject, any>({
      url: `/packForm/getList`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 发货单模块
   * @name DelPostFormBatch
   * @summary 批量删除发货单
   * @request POST:/packForm/delPackFormBatch
   */
  delPostFormBatch = (data: string[]) =>
    request<RObject, any>({
      url: `/packForm/delPackFormBatch`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 发货单模块
   * @name DelBatchPackForm
   * @summary 批量删除发货单
   * @request POST:/packForm/delBatchPackForm
   */
  delBatchPackForm = (data: string[]) =>
    request<RObject, any>({
      url: `/packForm/delBatchPackForm`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 发货单模块
   * @name CreatPackFormNo
   * @summary 生成发货单号
   * @request GET:/packForm/creatPackFormNo
   */
  creatPackFormNo = (query: {
    /** @format int64 */
    num: number
  }) =>
    request<RListString, any>({
      url: `/packForm/creatPackFormNo`,
      method: 'GET',
      params: query
    })
}

export default new PackFormAPI()
