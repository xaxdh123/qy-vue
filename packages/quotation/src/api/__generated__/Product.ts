import type {
  AjaxResult,
  BasePage,
  ExpansionRelDTO,
  PriceAbstractStrategyOrgProductRel,
  PricePage,
  ProductAbstractStrategyOrgRelDTO,
  ProductFormulaRelDTO,
  ProductRelDTO,
  SaleFinishedProductVO
} from './data-contracts'
import request from './http-client'

class ProductAPI {
  /**
   * No description
   *
   * @tags 产品参数接口
   * @name SaveSaleFinishProductExpansionRel
   * @summary 产品关联公式
   * @request POST:/product/saveSaleFinishProductExpansionRel
   */
  saveSaleFinishProductExpansionRel = (data: ExpansionRelDTO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/product/saveSaleFinishProductExpansionRel`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 产品参数接口
   * @name SavePutFormula
   * @summary 产品新增插拼方式
   * @request POST:/product/savePutFormula
   */
  savePutFormula = (data: Record<string, number[]>, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/product/savePutFormula`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * @description 产品关联重量公式
   *
   * @tags 产品参数接口
   * @name SaveProductWeightFormula
   * @request POST:/product/saveProductWeightFormula
   */
  saveProductWeightFormula = (data: ProductFormulaRelDTO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/product/saveProductWeightFormula`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * @description 产品关联重量公式
   *
   * @tags 产品参数接口
   * @name SaveProductVolumeFormula
   * @request POST:/product/saveProductVolumeFormula
   */
  saveProductVolumeFormula = (data: ProductFormulaRelDTO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/product/saveProductVolumeFormula`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 产品参数接口
   * @name SaveProductTemplateTree
   * @summary 新增模板树
   * @request POST:/product/saveProductTemplateTree
   */
  saveProductTemplateTree = (data: ProductRelDTO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/product/saveProductTemplateTree`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 产品参数接口
   * @name SaveProductStrategyOrgRel
   * @summary 产品关联新增策略组
   * @request POST:/product/saveProductStrategyOrgRel
   */
  saveProductStrategyOrgRel = (data: ProductAbstractStrategyOrgRelDTO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/product/saveProductStrategyOrgRel`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * @description 产品关联面积公式
   *
   * @tags 产品参数接口
   * @name SaveProductAreaFormula
   * @request POST:/product/saveProductAreaFormula
   */
  saveProductAreaFormula = (data: ProductFormulaRelDTO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/product/saveProductAreaFormula`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 产品参数接口
   * @name RelatedProductInformation
   * @summary 产品关联
   * @request POST:/product/relatedProductInformation
   */
  relatedProductInformation = (data: SaleFinishedProductVO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/product/relatedProductInformation`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * @description 更新产品关联单元缓存
   *
   * @tags 产品参数接口
   * @name RefreshProductCache
   * @request POST:/product/refresh/cache
   */
  refreshProductCache = (data: string[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/product/refresh/cache`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 产品参数接口
   * @name ProductPolicyGroup
   * @summary 产品新增关联策略组
   * @request POST:/product/productPolicyGroup
   */
  productPolicyGroup = (data: PriceAbstractStrategyOrgProductRel, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/product/productPolicyGroup`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 产品参数接口
   * @name GetProductWidgetList
   * @summary 获取产品部件的列表
   * @request POST:/product/getProductWidgetList
   */
  getProductWidgetList = (data: PricePage, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/product/getProductWidgetList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 产品参数接口
   * @name GetProductTemplateTree
   * @summary 获取策略模板树
   * @request POST:/product/getProductTemplateTree
   */
  getProductTemplateTree = (data: PricePage, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/product/getProductTemplateTree`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 产品参数接口
   * @name GetProductOrgRelList
   * @summary 获取产品的列表
   * @request POST:/product/getProductOrgRelList
   */
  getProductOrgRelList = (data: PricePage, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/product/getProductOrgRelList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 产品参数接口
   * @name GetProductList
   * @summary 获取产品的列表
   * @request POST:/product/getProductList
   */
  getProductList = (data: PricePage, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/product/getProductList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 产品参数接口
   * @name GetProductDetails
   * @summary 获取产品的详情
   * @request POST:/product/getProductDetails
   */
  getProductDetails = (data: PricePage, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/product/getProductDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 产品参数接口
   * @name GetManageProductCategory
   * @summary 获取商品分类和商品详情
   * @request POST:/product/getManageProductCategory
   */
  getManageProductCategory = (configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/product/getManageProductCategory`,
      method: 'POST',
      ...configs
    })
  /**
   * No description
   *
   * @tags 产品参数接口
   * @name GetInterpolationDetails
   * @summary 获取插拼详情
   * @request POST:/product/getInterpolationDetails
   */
  getInterpolationDetails = (data: BasePage, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/product/getInterpolationDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 产品参数接口
   * @name GetCommodityDetail
   * @summary 获取商品详情
   * @request POST:/product/getCommodityDetail
   */
  getCommodityDetail = (data: BasePage, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/product/getCommodityDetail`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * @description 批量复制展开方式
   *
   * @tags 产品参数接口
   * @name BatchCopyExpansion
   * @request POST:/product/batchCopyExpansion
   */
  batchCopyExpansion = (data: ExpansionRelDTO[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/product/batchCopyExpansion`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 产品参数接口
   * @name GetProductRelItem
   * @request GET:/product/relItem
   */
  getProductRelItem = (
    query: {
      productCode: string
    },
    configs = {}
  ) =>
    request<AjaxResult, AjaxResult>({
      url: `/product/relItem`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 产品参数接口
   * @name GetProductWidgetCategory
   * @summary 获取产品部件的分类列表
   * @request GET:/product/getProductWidgetCategory
   */
  getProductWidgetCategory = (
    query?: {
      conditions?: string
    },
    configs = {}
  ) =>
    request<AjaxResult, AjaxResult>({
      url: `/product/getProductWidgetCategory`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 产品参数接口
   * @name GetProductCategory
   * @summary 获取产品的分类列表
   * @request GET:/product/getProductCategory
   */
  getProductCategory = (
    query?: {
      conditions?: string
    },
    configs = {}
  ) =>
    request<AjaxResult, AjaxResult>({
      url: `/product/getProductCategory`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 产品参数接口
   * @name DeleteUnusedItem
   * @request GET:/product/deleteUnusedItem
   */
  deleteUnusedItem = (configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/product/deleteUnusedItem`,
      method: 'GET',
      ...configs
    })
}

export default new ProductAPI()
