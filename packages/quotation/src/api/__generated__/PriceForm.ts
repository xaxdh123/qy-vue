import type {
  AjaxResult,
  CategoryBatch,
  JsonNode,
  PriceForm,
  PriceFormAttribute,
  PriceFormVO,
  PricePage
} from './data-contracts'
import request from './http-client'

class PriceFormAPI {
  /**
   * No description
   *
   * @tags 表单模块
   * @name UpForm
   * @summary 修改表单
   * @request POST:/priceForm/upForm
   */
  upForm = (data: PriceFormVO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/priceForm/upForm`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 表单模块
   * @name UpFormOrSku
   * @summary 修改spu下的sku对应的表单属性值
   * @request POST:/priceForm/upFormOrSku
   */
  upFormOrSku = (data: PriceFormAttribute, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/priceForm/upFormOrSku`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 表单模块
   * @name UpFormAndRemoveFromModel
   * @summary 更新表单并从模型中移除
   * @request POST:/priceForm/upFormAndRemoveFromModel
   */
  upFormAndRemoveFromModel = (data: PriceFormVO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/priceForm/upFormAndRemoveFromModel`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 表单模块
   * @name SaveVariable
   * @summary 新增表单
   * @request POST:/priceForm/saveForm
   */
  saveVariable = (data: PriceFormVO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/priceForm/saveForm`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 表单模块
   * @name MoveCategory
   * @summary 批量移动表单分类
   * @request POST:/priceForm/moveCategory
   */
  moveCategory = (data: CategoryBatch, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/priceForm/moveCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 表单模块
   * @name GetSkuList
   * @summary 获取spu下的sku属性值
   * @request POST:/priceForm/getSkuList
   */
  getSkuList = (data: string[], configs = {}) =>
    request<JsonNode, AjaxResult>({
      url: `/priceForm/getSkuList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 表单模块
   * @name GetSkuFormAttrList
   * @summary 根据sku获取表单属性列表
   * @request POST:/priceForm/getSkuFormAttrList
   */
  getSkuFormAttrList = (data: string[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/priceForm/getSkuFormAttrList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 表单模块
   * @name GetSameAttrModel
   * @summary 获取表单相同属性的模型列表
   * @request POST:/priceForm/getSameAttrModel
   */
  getSameAttrModel = (data: PriceFormVO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/priceForm/getSameAttrModel`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 表单模块
   * @name GetFormPage
   * @summary 分页查询表单基本信息
   * @request POST:/priceForm/getFormPage
   */
  getFormPage = (data: PricePage, configs = {}) =>
    request<PriceForm, AjaxResult>({
      url: `/priceForm/getFormPage`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 表单模块
   * @name GetFormAttrPage
   * @summary 查询表单详细信息
   * @request POST:/priceForm/getFormAttr
   */
  getFormAttrPage = (data: PricePage, configs = {}) =>
    request<PriceFormVO, AjaxResult>({
      url: `/priceForm/getFormAttr`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 表单模块
   * @name GetDetails
   * @summary 回显属性详情
   * @request POST:/priceForm/getDetails
   */
  getDetails = (data: PricePage, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/priceForm/getDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 表单模块
   * @name GetAttrPage
   * @summary 远程查询所有属性列表
   * @request POST:/priceForm/getAttributePage
   */
  getAttrPage = (data: PricePage, configs = {}) =>
    request<JsonNode, AjaxResult>({
      url: `/priceForm/getAttributePage`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 表单模块
   * @name GetAttrName
   * @summary 回显属性名称
   * @request POST:/priceForm/getAttrName
   */
  getAttrName = (data: string[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/priceForm/getAttrName`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 表单模块
   * @name GetAttrCategory
   * @summary 获取属性分类列表
   * @request POST:/priceForm/getAttrCategory
   */
  getAttrCategory = (configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/priceForm/getAttrCategory`,
      method: 'POST',
      ...configs
    })
  /**
   * No description
   *
   * @tags 表单模块
   * @name FormRelModel
   * @summary 表单关联模型
   * @request POST:/priceForm/formRelModel
   */
  formRelModel = (data: PriceFormVO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/priceForm/formRelModel`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 表单模块
   * @name DelForm
   * @summary 批量删除表单
   * @request POST:/priceForm/delForm
   */
  delForm = (data: string[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/priceForm/delForm`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 表单模块
   * @name DelFormConfirm
   * @summary 批量删除表单（二次确认）
   * @request POST:/priceForm/delFormConfirm
   */
  delFormConfirm = (data: string[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/priceForm/delFormConfirm`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 表单模块
   * @name GetAttrConfig
   * @summary 获取属性类型列表
   * @request GET:/priceForm/getAttrType
   */
  getAttrConfig = (
    query: {
      /**
       * 传入1
       * @format int32
       */
      num: number
    },
    configs = {}
  ) =>
    request<AjaxResult, AjaxResult>({
      url: `/priceForm/getAttrType`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new PriceFormAPI()
