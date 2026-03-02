import type {
  AjaxResult,
  AttributeOrType,
  CategoryBatch,
  JsonNode,
  PriceFormVO,
  PricePage,
  PricePublicFormModel,
  PricePublicFormModelVO
} from './data-contracts'
import request from './http-client'

class FormModeAPI {
  /**
   * No description
   *
   * @tags 表单模型模块
   * @name UpFormModel
   * @summary 修改表单模板
   * @request POST:/formMode/upFormModel
   */
  upFormModel = (data: PricePublicFormModelVO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/formMode/upFormModel`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 表单模型模块
   * @name SaveFormModel
   * @summary 新增计算模板
   * @request POST:/formMode/saveFormModel
   */
  saveFormModel = (data: PricePublicFormModelVO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/formMode/saveFormModel`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 表单模型模块
   * @name MoveCategory
   * @summary 批量移动模型分类
   * @request POST:/formMode/moveCategory
   */
  moveCategory = (data: CategoryBatch, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/formMode/moveCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 表单模型模块
   * @name GetFormModel
   * @summary 获取表单模型
   * @request POST:/formMode/getFormModel
   */
  getFormModel = (data: PricePage, configs = {}) =>
    request<PricePublicFormModelVO, AjaxResult>({
      url: `/formMode/getFormModel`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 表单模型模块
   * @name GetFormModelPage
   * @summary 分页查询计算模板
   * @request POST:/formMode/getFormModelPage
   */
  getFormModelPage = (data: PricePage, configs = {}) =>
    request<PricePublicFormModel, AjaxResult>({
      url: `/formMode/getFormModelPage`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 表单模型模块
   * @name GetFormDetail
   * @summary 分页获取表单详情
   * @request POST:/formMode/getFormDetail
   */
  getFormDetail = (data: PricePage, configs = {}) =>
    request<PriceFormVO, AjaxResult>({
      url: `/formMode/getFormDetail`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 表单模型模块
   * @name GetAttrPage
   * @summary 远程查询所有属性列表
   * @request POST:/formMode/getAttributePage
   */
  getAttrPage = (data: PricePage, configs = {}) =>
    request<JsonNode, AjaxResult>({
      url: `/formMode/getAttributePage`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 表单模型模块
   * @name GetAttrCategory
   * @summary 获取属性分类列表
   * @request POST:/formMode/getAttrCategory
   */
  getAttrCategory = (configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/formMode/getAttrCategory`,
      method: 'POST',
      ...configs
    })
  /**
   * No description
   *
   * @tags 表单模型模块
   * @name DelFormModel
   * @summary 批量删除计算模板
   * @request POST:/formMode/delFormModel
   */
  delFormModel = (data: string[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/formMode/delFormModel`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 表单模型模块
   * @name AttributeAssociationForm
   * @summary 属性关联表单
   * @request POST:/formMode/attributeAssociationForm
   */
  attributeAssociationForm = (data: AttributeOrType, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/formMode/attributeAssociationForm`,
      method: 'POST',
      ...configs,
      data: data
    })
}

export default new FormModeAPI()
