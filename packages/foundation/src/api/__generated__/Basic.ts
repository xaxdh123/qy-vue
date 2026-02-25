import type {
  AjaxResult,
  BaseList,
  BasePage,
  ProductBasicAttributeLimit,
  ProductBasicAttributeVo
} from './data-contracts'
import request from './http-client'

class BasicAPI {
  /**
   * No description
   *
   * @tags 基础属性模块
   * @name UpdateBasic
   * @summary 基础属性更新
   * @request POST:/basic/updateBasic
   */
  updateBasic = (data: ProductBasicAttributeVo, configs = {}) =>
    request<AjaxResult, any>({
      url: `/basic/updateBasic`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础属性模块
   * @name UpdateAttr
   * @summary 基础属性更新V2版本，未使用
   * @request POST:/basic/updateAttr
   */
  updateAttr = (data: ProductBasicAttributeVo, configs = {}) =>
    request<AjaxResult, any>({
      url: `/basic/updateAttr`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础属性模块
   * @name SynAttr
   * @summary 根据mode修改属性
   * @request POST:/basic/synAttr
   */
  synAttr = (data: BaseList, configs = {}) =>
    request<AjaxResult, any>({
      url: `/basic/synAttr`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础属性模块
   * @name SaveBasic
   * @summary 基础属性新增
   * @request POST:/basic/saveBasic
   */
  saveBasic = (data: ProductBasicAttributeVo, configs = {}) =>
    request<AjaxResult, any>({
      url: `/basic/saveBasic`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础属性模块
   * @name SaveBasicLimit
   * @summary 新增属性限制范围
   * @request POST:/basic/saveBasicLimit
   */
  saveBasicLimit = (data: ProductBasicAttributeLimit, configs = {}) =>
    request<AjaxResult, any>({
      url: `/basic/saveBasicLimit`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础属性模块
   * @name RemoveAttr
   * @summary 真删除属性
   * @request POST:/basic/removeAttr
   */
  removeAttr = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/basic/removeAttr`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础属性模块
   * @name ReductionAttr
   * @summary 还原属性
   * @request POST:/basic/reductionAttr
   */
  reductionAttr = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/basic/reductionAttr`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础属性模块
   * @name MoveBatch
   * @summary 批量修改属性分类
   * @request POST:/basic/moveBatch
   */
  moveBatch = (data: BaseList, configs = {}) =>
    request<AjaxResult, any>({
      url: `/basic/moveBatch`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础属性模块
   * @name GetBasicList
   * @summary 基础属性列表展示
   * @request POST:/basic/list
   */
  getBasicList = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/basic/list`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础属性模块
   * @name GetDetails
   * @summary 获取属性详情
   * @request POST:/basic/getDetails
   */
  getDetails = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/basic/getDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础属性模块
   * @name GetBasicPage
   * @summary 获取属性
   * @request POST:/basic/getBasicPage
   */
  getBasicPage = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/basic/getBasicPage`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础属性模块
   * @name GetAttrName
   * @summary 获取属性名称
   * @request POST:/basic/getAttrName
   */
  getAttrName = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/basic/getAttrName`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础属性模块
   * @name GetAttrByNames
   * @summary 根据名称获取属性
   * @request POST:/basic/getAttrByNames
   */
  getAttrByNames = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/basic/getAttrByNames`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础属性模块
   * @name GetAttrByCodes
   * @summary 根据编码集获取属性
   * @request POST:/basic/getAttrByCodes
   */
  getAttrByCodes = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/basic/getAttrByCodes`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础属性模块
   * @name GetAttrByCodeList
   * @summary 根据编码集获取属性
   * @request POST:/basic/getAttrByCodeList
   */
  getAttrByCodeList = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/basic/getAttrByCodeList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础属性模块
   * @name GetAllAttr
   * @summary 获取全部属性
   * @request POST:/basic/getAllAttr
   */
  getAllAttr = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/basic/getAllAttr`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础属性模块
   * @name GetAllAttrNotPage
   * @summary 获取全部属性,不分页
   * @request POST:/basic/getAllAttrNotPage
   */
  getAllAttrNotPage = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/basic/getAllAttrNotPage`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础属性模块
   * @name DeleteCategory
   * @summary 删除属性分类
   * @request POST:/basic/deleteCategory
   */
  deleteCategory = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/basic/deleteCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础属性模块
   * @name DeleteBasicList
   * @summary 批量删除属性
   * @request POST:/basic/deleteBasicList
   */
  deleteBasicList = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/basic/deleteBasicList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础属性模块
   * @name GetAttrByModel
   * @summary 根据mode获取属性编码
   * @request GET:/basic/getAttrByModel
   */
  getAttrByModel = (
    query: {
      code: string
    },
    configs = {}
  ) =>
    request<AjaxResult, any>({
      url: `/basic/getAttrByModel`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new BasicAPI()
