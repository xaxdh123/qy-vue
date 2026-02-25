import type { AjaxResult, CategoryBatch, PricePage, PriceVariable } from './data-contracts'
import request from './http-client'

class PriceVariableAPI {
  /**
   * No description
   *
   * @tags 公共变量模块
   * @name UpVariable
   * @summary 修改公共变量
   * @request POST:/priceVariable/upVariable
   */
  upVariable = (data: PriceVariable, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/priceVariable/upVariable`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 公共变量模块
   * @name SaveVariable
   * @summary 新增公共变量
   * @request POST:/priceVariable/saveVariable
   */
  saveVariable = (data: PriceVariable, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/priceVariable/saveVariable`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 公共变量模块
   * @name MoveCategory
   * @summary 批量移动公共变量分类
   * @request POST:/priceVariable/moveCategory
   */
  moveCategory = (data: CategoryBatch, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/priceVariable/moveCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 公共变量模块
   * @name GetVariablePage
   * @summary 分页查询
   * @request POST:/priceVariable/getVariablePage
   */
  getVariablePage = (data: PricePage, configs = {}) =>
    request<PriceVariable, AjaxResult>({
      url: `/priceVariable/getVariablePage`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 公共变量模块
   * @name GetCache
   * @summary 获取缓存数据
   * @request POST:/priceVariable/getCache
   */
  getCache = (configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/priceVariable/getCache`,
      method: 'POST',
      ...configs
    })
  /**
   * No description
   *
   * @tags 公共变量模块
   * @name SaveVariable2
   * @summary 公共变量详情
   * @request POST:/priceVariable/detail
   * @originalName saveVariable
   * @duplicate
   */
  saveVariable2 = (
    query: {
      publicVariableCode: string
    },
    configs = {}
  ) =>
    request<AjaxResult, AjaxResult>({
      url: `/priceVariable/detail`,
      method: 'POST',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 公共变量模块
   * @name DelVariable
   * @summary 删除公共变量
   * @request POST:/priceVariable/delVariable
   */
  delVariable = (data: string[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/priceVariable/delVariable`,
      method: 'POST',
      ...configs,
      data: data
    })
}

export default new PriceVariableAPI()
