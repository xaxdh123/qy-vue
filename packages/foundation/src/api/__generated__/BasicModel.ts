import type {
  AjaxResult,
  BaseList,
  BasePage,
  BasicAttributeLimitModelVo,
  ProductBasicAttributeLimitModelCategory
} from './data-contracts'
import request from './http-client'

class BasicModelAPI {
  /**
   * No description
   *
   * @tags 基础属性模型模块
   * @name UpdateModel
   * @summary 基础属性模板更新
   * @request POST:/basicModel/updateModel
   */
  updateModel = (data: BasicAttributeLimitModelVo, configs = {}) =>
    request<AjaxResult, any>({
      url: `/basicModel/updateModel`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础属性模型模块
   * @name UpdateCategory
   * @summary 基础属性模板分类更新
   * @request POST:/basicModel/updateCategory
   */
  updateCategory = (data: ProductBasicAttributeLimitModelCategory, configs = {}) =>
    request<AjaxResult, any>({
      url: `/basicModel/updateCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础属性模型模块
   * @name SaveModel
   * @summary 新增属性模板
   * @request POST:/basicModel/saveModel
   */
  saveModel = (data: BasicAttributeLimitModelVo, configs = {}) =>
    request<AjaxResult, any>({
      url: `/basicModel/saveModel`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础属性模型模块
   * @name SaveCategory
   * @summary 新增属性模板分类
   * @request POST:/basicModel/saveCategory
   */
  saveCategory = (data: ProductBasicAttributeLimitModelCategory, configs = {}) =>
    request<AjaxResult, any>({
      url: `/basicModel/saveCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础属性模型模块
   * @name RemoveAttrModel
   * @summary 真删除属性模板
   * @request POST:/basicModel/removeAttrModel
   */
  removeAttrModel = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/basicModel/removeAttrModel`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础属性模型模块
   * @name ReductionAttrModel
   * @summary 还原属性模板
   * @request POST:/basicModel/reductionAttrModel
   */
  reductionAttrModel = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/basicModel/reductionAttrModel`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础属性模型模块
   * @name MoveBatch
   * @summary 批量修改属性分类
   * @request POST:/basicModel/moveBatch
   */
  moveBatch = (data: BaseList, configs = {}) =>
    request<AjaxResult, any>({
      url: `/basicModel/moveBatch`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础属性模型模块
   * @name GetModel
   * @summary 获取基础属性模板
   * @request POST:/basicModel/getModel
   */
  getModel = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/basicModel/getModel`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础属性模型模块
   * @name GetModelValueById
   * @summary 根据code查询属性模板限值范围,只要code
   * @request POST:/basicModel/getModelValueByCode
   */
  getModelValueById = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/basicModel/getModelValueByCode`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础属性模型模块
   * @name GetModelList
   * @summary 获取基础属性模板列表
   * @request POST:/basicModel/getModelList
   */
  getModelList = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/basicModel/getModelList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础属性模型模块
   * @name GetModelDetails
   * @summary 获取基础属性模板详情，传模板code
   * @request POST:/basicModel/getModelDetails
   */
  getModelDetails = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/basicModel/getModelDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础属性模型模块
   * @name DeleteCategory
   * @summary 删除属性模板分类,只传code
   * @request POST:/basicModel/deleteCategory
   */
  deleteCategory = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/basicModel/deleteCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础属性模型模块
   * @name DelAttrModel
   * @summary 基础属性模板批量删除
   * @request POST:/basicModel/delAttrModel
   */
  delAttrModel = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/basicModel/delAttrModel`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础属性模型模块
   * @name GetModelCategory
   * @summary 获取属性模板分类
   * @request GET:/basicModel/getModelCategory
   */
  getModelCategory = (configs = {}) =>
    request<AjaxResult, any>({
      url: `/basicModel/getModelCategory`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 基础属性模型模块
   * @name GetModelAll
   * @summary 获取全部基础属性模板
   * @request GET:/basicModel/getModelAll
   */
  getModelAll = (
    query: {
      type: string
    },
    configs = {}
  ) =>
    request<AjaxResult, any>({
      url: `/basicModel/getModelAll`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 基础属性模型模块
   * @name GetChildCategory
   * @summary 获取分类及其下面子分类
   * @request GET:/basicModel/getChildCategory
   */
  getChildCategory = (
    query: {
      conditions: string
    },
    configs = {}
  ) =>
    request<AjaxResult, any>({
      url: `/basicModel/getChildCategory`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new BasicModelAPI()
