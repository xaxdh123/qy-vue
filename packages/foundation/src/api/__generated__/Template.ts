import type {
  AjaxResult,
  BaseList,
  BasePage,
  FactoryArrangeTemplateCategory,
  FactoryArrangeTemplateVo,
  FactoryArrangeType
} from './data-contracts'
import request from './http-client'

class TemplateAPI {
  /**
   * No description
   *
   * @tags 工序组模块
   * @name UpdateType
   * @summary 修改工序组类别列表
   * @request POST:/template/updateType
   */
  updateType = (data: FactoryArrangeType, configs = {}) =>
    request<AjaxResult, any>({
      url: `/template/updateType`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 工序组模块
   * @name UpdateTemplate
   * @summary 修改工序组
   * @request POST:/template/updateTemplate
   */
  updateTemplate = (data: FactoryArrangeTemplateVo, configs = {}) =>
    request<AjaxResult, any>({
      url: `/template/updateTemplate`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 工序组模块
   * @name UpdateCategory
   * @summary 修改工序组属性分类
   * @request POST:/template/updateCategory
   */
  updateCategory = (data: FactoryArrangeTemplateCategory, configs = {}) =>
    request<AjaxResult, any>({
      url: `/template/updateCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 工序组模块
   * @name SaveType
   * @summary 新增工序组类别列表
   * @request POST:/template/saveType
   */
  saveType = (data: FactoryArrangeType, configs = {}) =>
    request<AjaxResult, any>({
      url: `/template/saveType`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 工序组模块
   * @name SaveTemplate
   * @summary 新增工序组
   * @request POST:/template/saveTemplate
   */
  saveTemplate = (data: FactoryArrangeTemplateVo, configs = {}) =>
    request<AjaxResult, any>({
      url: `/template/saveTemplate`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 工序组模块
   * @name SaveCategory
   * @summary 新增工序组属性分类列表
   * @request POST:/template/saveCategory
   */
  saveCategory = (data: FactoryArrangeTemplateCategory, configs = {}) =>
    request<AjaxResult, any>({
      url: `/template/saveCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 工序组模块
   * @name RemoveType
   * @summary 真删除工序组类别
   * @request POST:/template/removeType
   */
  removeType = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/template/removeType`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 工序组模块
   * @name RemoveTemplate
   * @summary 真删除工序组
   * @request POST:/template/removeTemplate
   */
  removeTemplate = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/template/removeTemplate`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 工序组模块
   * @name ReductionType
   * @summary 还原工序组类别()
   * @request POST:/template/reductionType
   */
  reductionType = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/template/reductionType`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 工序组模块
   * @name ReductionTemplate
   * @summary 还原工序组
   * @request POST:/template/reductionTemplate
   */
  reductionTemplate = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/template/reductionTemplate`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 工序组模块
   * @name MoveBatch
   * @summary 批量修改属性分类
   * @request POST:/template/moveBatch
   */
  moveBatch = (data: BaseList, configs = {}) =>
    request<AjaxResult, any>({
      url: `/template/moveBatch`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 工序组模块
   * @name GetTypeList
   * @summary 获取工序组类别列表,分页
   * @request POST:/template/getTypeList
   */
  getTypeList = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/template/getTypeList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 工序组模块
   * @name GetTypeDetails
   * @summary 工序组类别详情
   * @request POST:/template/getTypeDetails
   */
  getTypeDetails = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/template/getTypeDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 工序组模块
   * @name GetTemplateList
   * @request POST:/template/getTemplateList
   */
  getTemplateList = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/template/getTemplateList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 工序组模块
   * @name GetTemplateDetails
   * @summary 获取工序组详情
   * @request POST:/template/getTemplateDetails
   */
  getTemplateDetails = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/template/getTemplateDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 工序组模块
   * @name GetList
   * @summary 获取工序组列表
   * @request POST:/template/getList
   */
  getList = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/template/getList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 工序组模块
   * @name GetCategory
   * @summary 获取工序组属性分类列表
   * @request POST:/template/getCategory
   */
  getCategory = (configs = {}) =>
    request<AjaxResult, any>({
      url: `/template/getCategory`,
      method: 'POST',
      ...configs
    })
  /**
   * No description
   *
   * @tags 工序组模块
   * @name DeleteType
   * @summary 批量删除工序组类别列表
   * @request POST:/template/deleteType
   */
  deleteType = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/template/deleteType`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 工序组模块
   * @name DeleteTemplate
   * @summary 批量删除工序组
   * @request POST:/template/deleteTemplate
   */
  deleteTemplate = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/template/deleteTemplate`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 工序组模块
   * @name DeleteCategory
   * @summary 删除工序组属性分类
   * @request POST:/template/deleteCategory
   */
  deleteCategory = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/template/deleteCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 工序组模块
   * @name GetChildCategory
   * @summary 获取分类及其下面子分类
   * @request GET:/template/getChildCategory
   */
  getChildCategory = (
    query: {
      conditions: string
    },
    configs = {}
  ) =>
    request<AjaxResult, any>({
      url: `/template/getChildCategory`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 工序组模块
   * @name GetAllTypeList
   * @request GET:/template/getAllTypeList
   */
  getAllTypeList = (configs = {}) =>
    request<AjaxResult, any>({
      url: `/template/getAllTypeList`,
      method: 'GET',
      ...configs
    })
}

export default new TemplateAPI()
