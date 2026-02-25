import type { AjaxResult, BasePage, SellingWareVisibleDTO } from './data-contracts'
import request from './http-client'

class WareAPI {
  /**
   * No description
   *
   * @tags 商品可见模块
   * @name UpdateVisibleWares
   * @summary 修改商品商品设置
   * @request POST:/ware/visible/update
   */
  updateVisibleWares = (data: SellingWareVisibleDTO, configs = {}) =>
    request<AjaxResult, any>({
      url: `/ware/visible/update`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 商品可见模块
   * @name AddVisibleWares
   * @summary 新增商品商品设置
   * @request POST:/ware/visible/save
   */
  addVisibleWares = (data: SellingWareVisibleDTO, configs = {}) =>
    request<AjaxResult, any>({
      url: `/ware/visible/save`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 商品可见模块
   * @name GetVisibleWaresPage
   * @summary 获取商品可见分页列表
   * @request POST:/ware/visible/page
   */
  getVisibleWaresPage = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/ware/visible/page`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 商品可见模块
   * @name DeleteVisibleWares
   * @summary 删除商品商品设置
   * @request POST:/ware/visible/delete
   */
  deleteVisibleWares = (data: number[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/ware/visible/delete`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 商品可见模块
   * @name GetByUser
   * @request GET:/ware/visible/getByUser
   */
  getByUser = (
    query: {
      /** @format int64 */
      userId: number
    },
    configs = {}
  ) =>
    request<AjaxResult, any>({
      url: `/ware/visible/getByUser`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 商品可见模块
   * @name GetVisibleWaresDetails
   * @summary 获取商品可见详情
   * @request GET:/ware/visible/detail
   */
  getVisibleWaresDetails = (
    query: {
      /** @format int64 */
      id: number
    },
    configs = {}
  ) =>
    request<AjaxResult, any>({
      url: `/ware/visible/detail`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new WareAPI()
