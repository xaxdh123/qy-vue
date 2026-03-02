/* eslint-disable */
/* tslint:disable */

import type {
  RObject,
  RWmsPackSystemOrderVo,
  WmsPackSysPostForm,
  WmsPackSysPostFormQo,
  WmsPackSysPostFormVo
} from './data-contracts'
import request from './http-client'

class PostFormAPI {
  /**
   * No description
   *
   * @tags 物流单模块
   * @name UpdatePostForm
   * @summary 更新物流单
   * @request POST:/postForm/updatePostForm
   */
  updatePostForm = (data: WmsPackSysPostFormVo) =>
    request<RObject, any>({
      url: `/postForm/updatePostForm`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 物流单模块
   * @name GetPostFormDetails
   * @summary 获取物流单详情
   * @request POST:/postForm/getPostFormDetails
   */
  getPostFormDetails = (data: WmsPackSysPostForm) =>
    request<RWmsPackSystemOrderVo, any>({
      url: `/postForm/getPostFormDetails`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 物流单模块
   * @name GetList
   * @summary 物流单列表
   * @request POST:/postForm/getList
   */
  getList = (data: WmsPackSysPostFormQo) =>
    request<RObject, any>({
      url: `/postForm/getList`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 物流单模块
   * @name DelPostFormBatch
   * @summary 批量删除物流单
   * @request DELETE:/postForm/delPostFormBatch
   */
  delPostFormBatch = (data: string[]) =>
    request<RObject, any>({
      url: `/postForm/delPostFormBatch`,
      method: 'DELETE',
      data: data
    })
}

export default new PostFormAPI()
