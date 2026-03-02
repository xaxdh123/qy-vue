import type {
  AjaxResult,
  BaseList,
  BasePage,
  FactoryProcessWorkshopCategory,
  FactoryProcessWorkshopDto
} from './data-contracts'
import request from './http-client'

class WorkshopAPI {
  /**
   * No description
   *
   * @tags 车间模块
   * @name UpdateWorkshop
   * @summary 修改车间
   * @request POST:/workshop/updateWorkshop
   */
  updateWorkshop = (data: FactoryProcessWorkshopDto, configs = {}) =>
    request<AjaxResult, any>({
      url: `/workshop/updateWorkshop`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 车间模块
   * @name UpdateCategory
   * @summary 修改车间属性分类
   * @request POST:/workshop/updateCategory
   */
  updateCategory = (data: FactoryProcessWorkshopCategory, configs = {}) =>
    request<AjaxResult, any>({
      url: `/workshop/updateCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 车间模块
   * @name SaveWorkshop
   * @summary 新增车间
   * @request POST:/workshop/saveWorkshop
   */
  saveWorkshop = (data: FactoryProcessWorkshopDto, configs = {}) =>
    request<AjaxResult, any>({
      url: `/workshop/saveWorkshop`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 车间模块
   * @name SaveCategory
   * @summary 新增车间 属性分类列表
   * @request POST:/workshop/saveCategory
   */
  saveCategory = (data: FactoryProcessWorkshopCategory, configs = {}) =>
    request<AjaxResult, any>({
      url: `/workshop/saveCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 车间模块
   * @name RemoveWorkshop
   * @summary 真删除车间
   * @request POST:/workshop/removeWorkshop
   */
  removeWorkshop = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/workshop/removeWorkshop`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 车间模块
   * @name ReductionWorkshop
   * @summary 还原车间
   * @request POST:/workshop/reductionWorkshop
   */
  reductionWorkshop = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/workshop/reductionWorkshop`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 车间模块
   * @name MoveBatch
   * @summary 批量修改属性分类
   * @request POST:/workshop/moveBatch
   */
  moveBatch = (data: BaseList, configs = {}) =>
    request<AjaxResult, any>({
      url: `/workshop/moveBatch`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 车间模块
   * @name GetWorkshopPage
   * @summary 获取车间
   * @request POST:/workshop/getWorkshopPage
   */
  getWorkshopPage = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/workshop/getWorkshopPage`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 车间模块
   * @name GetWorkshopDetails
   * @summary 获取车间详情
   * @request POST:/workshop/getWorkshopDetails
   */
  getWorkshopDetails = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/workshop/getWorkshopDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 车间模块
   * @name GetList
   * @summary 获取车间列表
   * @request POST:/workshop/getList
   */
  getList = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/workshop/getList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 车间模块
   * @name GetCategory
   * @summary 获取车间属性分类列表
   * @request POST:/workshop/getCategory
   */
  getCategory = (configs = {}) =>
    request<AjaxResult, any>({
      url: `/workshop/getCategory`,
      method: 'POST',
      ...configs
    })
  /**
   * No description
   *
   * @tags 车间模块
   * @name DeleteWorkshop
   * @summary 批量删除车间
   * @request POST:/workshop/deleteWorkshop
   */
  deleteWorkshop = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/workshop/deleteWorkshop`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 车间模块
   * @name DeleteCategory
   * @summary 删除车间属性分类
   * @request POST:/workshop/deleteCategory
   */
  deleteCategory = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/workshop/deleteCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 车间模块
   * @name GetUseWorkshop
   * @summary 根据userid获取车间
   * @request GET:/workshop/getUseWorkshop
   */
  getUseWorkshop = (
    query: {
      userId: string
    },
    configs = {}
  ) =>
    request<AjaxResult, any>({
      url: `/workshop/getUseWorkshop`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 车间模块
   * @name GetChildCategory
   * @summary 获取分类及其下面子分类
   * @request GET:/workshop/getChildCategory
   */
  getChildCategory = (
    query: {
      conditions: string
    },
    configs = {}
  ) =>
    request<AjaxResult, any>({
      url: `/workshop/getChildCategory`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new WorkshopAPI()
