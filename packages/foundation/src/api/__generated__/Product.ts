import type {
  AjaxResult,
  BaseList,
  BasePage,
  JsonNode,
  SaleFinishedProductCategory,
  SaleFinishedProductVo,
  SaleFinishedProductWidgetCategory
} from './data-contracts'
import request from './http-client'

class ProductAPI {
  /**
   * No description
   *
   * @tags 产品模块
   * @name UpdateProduct
   * @summary 修改产品
   * @request POST:/product/updateProduct
   */
  updateProduct = (data: SaleFinishedProductVo, configs = {}) =>
    request<AjaxResult, any>({
      url: `/product/updateProduct`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 产品模块
   * @name UpWidgetCategory
   * @summary 修改部件分类
   * @request POST:/product/upWidgetCategory
   */
  upWidgetCategory = (data: SaleFinishedProductWidgetCategory, configs = {}) =>
    request<AjaxResult, any>({
      url: `/product/upWidgetCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 产品模块
   * @name UpProductCategory
   * @summary 修改产品分类
   * @request POST:/product/upProductCategory
   */
  upProductCategory = (data: SaleFinishedProductCategory, configs = {}) =>
    request<AjaxResult, any>({
      url: `/product/upProductCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 产品模块
   * @name SynProductCache
   * @summary 同步产品缓存
   * @request POST:/product/synProductCache
   */
  synProductCache = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/product/synProductCache`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 产品模块
   * @name SaveWidgetCategory
   * @summary 新增部件分类
   * @request POST:/product/saveWidgetCategory
   */
  saveWidgetCategory = (data: SaleFinishedProductWidgetCategory, configs = {}) =>
    request<AjaxResult, any>({
      url: `/product/saveWidgetCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 产品模块
   * @name SaveProduct
   * @summary 新增产品,
   * @request POST:/product/saveProduct
   */
  saveProduct = (data: SaleFinishedProductVo, configs = {}) =>
    request<AjaxResult, any>({
      url: `/product/saveProduct`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 产品模块
   * @name SaveProductView
   * @summary 新增产品预览
   * @request POST:/product/saveProductView
   */
  saveProductView = (data: SaleFinishedProductVo, configs = {}) =>
    request<AjaxResult, any>({
      url: `/product/saveProductView`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 产品模块
   * @name SaveProductCategory
   * @summary 新增产品分类
   * @request POST:/product/saveProductCategory
   */
  saveProductCategory = (data: SaleFinishedProductCategory, configs = {}) =>
    request<AjaxResult, any>({
      url: `/product/saveProductCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 产品模块
   * @name RemoveProduct
   * @summary 真删除产品
   * @request POST:/product/removeProduct
   */
  removeProduct = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/product/removeProduct`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 产品模块
   * @name ReductionProduct
   * @summary 还原产品
   * @request POST:/product/reductionProduct
   */
  reductionProduct = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/product/reductionProduct`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 产品模块
   * @name MoveBatch
   * @summary 批量修改属性分类
   * @request POST:/product/moveBatch
   */
  moveBatch = (data: BaseList, configs = {}) =>
    request<AjaxResult, any>({
      url: `/product/moveBatch`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 产品模块
   * @name JudgeCombines
   * @summary 判断组合可行性
   * @request POST:/product/judgeCombines
   */
  judgeCombines = (data: JsonNode, configs = {}) =>
    request<AjaxResult, any>({
      url: `/product/judgeCombines`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 产品模块
   * @name GetWidgetProductCategory
   * @summary 获取产品部件分类
   * @request POST:/product/getWidgetProductCategory
   */
  getWidgetProductCategory = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/product/getWidgetProductCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 产品模块
   * @name GetWidgetDetails
   * @summary 获取部件详情,
   * @request POST:/product/getWidgetDetails
   */
  getWidgetDetails = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/product/getWidgetDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 产品模块
   * @name GetProductPage
   * @summary 获取产品
   * @request POST:/product/getProductPage
   */
  getProductPage = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/product/getProductPage`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 产品模块
   * @name GetProductNotHaveAttr
   * @summary 获取不包含属性产品
   * @request POST:/product/getProductNotHaveAttr
   */
  getProductNotHaveAttr = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/product/getProductNotHaveAttr`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 产品模块
   * @name GetProductMini
   * @summary 根据产品编码获取产品基础属性
   * @request POST:/product/getProductMini
   */
  getProductMini = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/product/getProductMini`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 产品模块
   * @name GetProductList
   * @summary 产品列表
   * @request POST:/product/getProductList
   */
  getProductList = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/product/getProductList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 产品模块
   * @name GetProductListByCodes
   * @summary 根据产品编码集获取产品列表
   * @request POST:/product/getProductListByCodes
   */
  getProductListByCodes = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/product/getProductListByCodes`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 产品模块
   * @name GetProductHaveAttr
   * @summary 获取包含属性的产品
   * @request POST:/product/getProductHaveAttr
   */
  getProductHaveAttr = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/product/getProductHaveAttr`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 产品模块
   * @name GetProductDetails
   * @summary 获取产品详情,
   * @request POST:/product/getProductDetails
   */
  getProductDetails = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/product/getProductDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 产品模块
   * @name GetProductDetailsV2
   * @summary 获取产品详情,
   * @request POST:/product/getProductDetailsV2
   */
  getProductDetailsV2 = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/product/getProductDetailsV2`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 产品模块
   * @name GetProductCategory
   * @summary 获取产品成品分类
   * @request POST:/product/getProductCategory
   */
  getProductCategory = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/product/getProductCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 产品模块
   * @name GetProductCategoryVo
   * @summary 获取产品成品分类(带产品)
   * @request POST:/product/getProductCategoryVo
   */
  getProductCategoryVo = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/product/getProductCategoryVo`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 产品模块
   * @name GetProductByCodes
   * @summary 查询产品信息
   * @request POST:/product/getProductByCodes
   */
  getProductByCodes = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/product/getProductByCodes`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 产品模块
   * @name GetProductAll
   * @summary 获取分类下的所有的产品
   * @request POST:/product/getProductAll
   */
  getProductAll = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/product/getProductAll`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 产品模块
   * @name ExportTemplate
   * @summary 导出模板
   * @request POST:/product/exportTemplate
   */
  exportTemplate = (data: BasePage, configs = {}) =>
    request<void, any>({
      url: `/product/exportTemplate`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 产品模块
   * @name DelWidgetCategory
   * @summary 删除产品部件分类
   * @request POST:/product/delWidgetCategory
   */
  delWidgetCategory = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/product/delWidgetCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 产品模块
   * @name DelProductRelAttr
   * @summary 删除产品属性
   * @request POST:/product/delProductRelAttr
   */
  delProductRelAttr = (data: BaseList, configs = {}) =>
    request<AjaxResult, any>({
      url: `/product/delProductRelAttr`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 产品模块
   * @name DelProductCategory
   * @summary 删除产品成品分类
   * @request POST:/product/delProductCategory
   */
  delProductCategory = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/product/delProductCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 产品模块
   * @name DeleteBatchProductWidget
   * @summary 批量删除部件
   * @request POST:/product/delBatchWidget
   */
  deleteBatchProductWidget = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/product/delBatchWidget`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 产品模块
   * @name DeleteBatchProduct
   * @summary 批量删除成品
   * @request POST:/product/delBatchProduct
   */
  deleteBatchProduct = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/product/delBatchProduct`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 产品模块
   * @name CopyRuleToProd
   * @summary 复制规则到指定产品
   * @request POST:/product/copyRuleToProd
   */
  copyRuleToProd = (
    query: {
      /** @format int64 */
      ruleId: number
      prodCode: string
    },
    configs = {}
  ) =>
    request<AjaxResult, any>({
      url: `/product/copyRuleToProd`,
      method: 'POST',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 产品模块
   * @name ChooseProduct
   * @summary 选择产品
   * @request POST:/product/chooseProduct
   */
  chooseProduct = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/product/chooseProduct`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 产品模块
   * @name AddProductRelAttr
   * @summary 新增产品属性
   * @request POST:/product/addProductRelAttr
   */
  addProductRelAttr = (data: BaseList, configs = {}) =>
    request<AjaxResult, any>({
      url: `/product/addProductRelAttr`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 产品模块
   * @name GetWidgetChildCategory
   * @summary 获取部件分类及其下面子分类
   * @request GET:/product/getWidgetChildCategory
   */
  getWidgetChildCategory = (
    query: {
      conditions: string
    },
    configs = {}
  ) =>
    request<AjaxResult, any>({
      url: `/product/getWidgetChildCategory`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 产品模块
   * @name GetProductImage
   * @summary 获取产品图片
   * @request GET:/product/getProductImage
   */
  getProductImage = (
    query: {
      value: string
    },
    configs = {}
  ) =>
    request<AjaxResult, any>({
      url: `/product/getProductImage`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 产品模块
   * @name GetLikeProduct
   * @summary 查询产品信息
   * @request GET:/product/getLikeProduct
   */
  getLikeProduct = (
    query: {
      name: string
    },
    configs = {}
  ) =>
    request<AjaxResult, any>({
      url: `/product/getLikeProduct`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 产品模块
   * @name GetFoundationCount
   * @summary 获取数据系统面板
   * @request GET:/product/getFoundationCount
   */
  getFoundationCount = (configs = {}) =>
    request<AjaxResult, any>({
      url: `/product/getFoundationCount`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 产品模块
   * @name GetChildCategory
   * @summary 获取分类及其下面子分类
   * @request GET:/product/getChildCategory
   */
  getChildCategory = (
    query: {
      conditions: string
    },
    configs = {}
  ) =>
    request<AjaxResult, any>({
      url: `/product/getChildCategory`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new ProductAPI()
