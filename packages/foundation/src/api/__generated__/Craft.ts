import type { AjaxResult, BaseList, BasePage, ProductEffectCraftCategory, ProductEffectCraftVo } from './data-contracts'
import request from './http-client'

class CraftAPI {
  /**
   * No description
   *
   * @tags 工艺属性模块
   * @name UpdateCraft
   * @summary 修改工艺
   * @request POST:/craft/updateCraft
   */
  updateCraft = (data: ProductEffectCraftVo, configs = {}) =>
    request<AjaxResult, any>({
      url: `/craft/updateCraft`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 工艺属性模块
   * @name UpdateCategory
   * @summary 修改工艺属性分类
   * @request POST:/craft/updateCategory
   */
  updateCategory = (data: ProductEffectCraftCategory, configs = {}) =>
    request<AjaxResult, any>({
      url: `/craft/updateCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 工艺属性模块
   * @name SaveCraft
   * @summary 保存工艺属性
   * @request POST:/craft/saveCraft
   */
  saveCraft = (data: ProductEffectCraftVo, configs = {}) =>
    request<AjaxResult, any>({
      url: `/craft/saveCraft`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 工艺属性模块
   * @name SaveCraftCategory
   * @summary 保存工艺属性分类
   * @request POST:/craft/saveCraftCategory
   */
  saveCraftCategory = (data: ProductEffectCraftCategory, configs = {}) =>
    request<AjaxResult, any>({
      url: `/craft/saveCraftCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 工艺属性模块
   * @name RemoveCraft
   * @summary 真删除工艺
   * @request POST:/craft/removeCraft
   */
  removeCraft = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/craft/removeCraft`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 工艺属性模块
   * @name ReductionCraft
   * @summary 还原工艺
   * @request POST:/craft/reductionCraft
   */
  reductionCraft = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/craft/reductionCraft`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 工艺属性模块
   * @name MoveBatch
   * @summary 批量修改属性分类
   * @request POST:/craft/moveBatch
   */
  moveBatch = (data: BaseList, configs = {}) =>
    request<AjaxResult, any>({
      url: `/craft/moveBatch`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 工艺属性模块
   * @name GetMutexRel
   * @summary 获取工艺互斥工艺
   * @request POST:/craft/getMutexRel
   */
  getMutexRel = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/craft/getMutexRel`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 工艺属性模块
   * @name GetCraftPage
   * @summary 获取工艺
   * @request POST:/craft/getCraftPage
   */
  getCraftPage = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/craft/getCraftPage`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 工艺属性模块
   * @name GetCraftList
   * @summary 工艺列表展示
   * @request POST:/craft/getCraftList
   */
  getCraftList = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/craft/getCraftList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 工艺属性模块
   * @name GetCategory
   * @summary 获取工艺属性分类列表
   * @request POST:/craft/getCategory
   */
  getCategory = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/craft/getCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 工艺属性模块
   * @name DeleteCraft
   * @summary 批量删除工艺，craftCode数组
   * @request POST:/craft/deleteCraft
   */
  deleteCraft = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/craft/deleteCraft`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 工艺属性模块
   * @name DeleteCraftCategory
   * @summary 删除工艺属性分类
   * @request POST:/craft/deleteCraftCategory
   */
  deleteCraftCategory = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/craft/deleteCraftCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 工艺属性模块
   * @name CraftDetails
   * @summary 获取工艺属性详情
   * @request POST:/craft/craftDetails
   */
  craftDetails = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/craft/craftDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 工艺属性模块
   * @name BatchDetails
   * @summary 批量获取工艺详情
   * @request POST:/craft/batchDetails
   */
  batchDetails = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/craft/batchDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 工艺属性模块
   * @name BatchCraft
   * @summary 批量获取工艺详情
   * @request POST:/craft/batchCraftByCodes
   */
  batchCraft = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/craft/batchCraftByCodes`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 工艺属性模块
   * @name GetCraft
   * @request GET:/craft/getCraft
   */
  getCraft = (
    query: {
      code: string
    },
    configs = {}
  ) =>
    request<AjaxResult, any>({
      url: `/craft/getCraft`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 工艺属性模块
   * @name GetChildCategory
   * @summary 获取分类及其下面子分类
   * @request GET:/craft/getChildCategory
   */
  getChildCategory = (
    query: {
      conditions: string
    },
    configs = {}
  ) =>
    request<AjaxResult, any>({
      url: `/craft/getChildCategory`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new CraftAPI()
