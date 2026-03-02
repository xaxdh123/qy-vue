import type {
  AjaxResult,
  BaseList,
  BasePage,
  ProductSellingWare,
  ProductSellingWareCategory,
  ProductSellingWareQo,
  ProductSellingWareVo
} from './data-contracts'
import request from './http-client'

class SellingAPI {
  /**
   * No description
   *
   * @tags 商品模块
   * @name UpdateStockNum
   * @summary 更新商品库存
   * @request POST:/selling/updateStockNum
   */
  updateStockNum = (data: ProductSellingWare[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/selling/updateStockNum`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 商品模块
   * @name UpdateSellingWare
   * @summary 更新商品
   * @request POST:/selling/updateSellingWare
   */
  updateSellingWare = (data: ProductSellingWareVo, configs = {}) =>
    request<AjaxResult, any>({
      url: `/selling/updateSellingWare`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 商品模块
   * @name UpdateCategory
   * @summary 修改商品属性分类
   * @request POST:/selling/updateCategory
   */
  updateCategory = (data: ProductSellingWareCategory, configs = {}) =>
    request<AjaxResult, any>({
      url: `/selling/updateCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 商品模块
   * @name SaveSellingWare
   * @summary 新增商品
   * @request POST:/selling/saveSellingWare
   */
  saveSellingWare = (data: ProductSellingWareVo, configs = {}) =>
    request<AjaxResult, any>({
      url: `/selling/saveSellingWare`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 商品模块
   * @name SaveCategory
   * @summary 新增商品属性分类列表
   * @request POST:/selling/saveCategory
   */
  saveCategory = (data: ProductSellingWareCategory, configs = {}) =>
    request<AjaxResult, any>({
      url: `/selling/saveCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 商品模块
   * @name RemoveSellingWare
   * @summary 真删除商品
   * @request POST:/selling/removeSellingWare
   */
  removeSellingWare = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/selling/removeSellingWare`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 商品模块
   * @name ReductionSellingWare
   * @summary 还原商品
   * @request POST:/selling/reductionSellingWare
   */
  reductionSellingWare = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/selling/reductionSellingWare`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 商品模块
   * @name MoveBatch
   * @summary 批量修改商品分类
   * @request POST:/selling/moveBatch
   */
  moveBatch = (data: BaseList, configs = {}) =>
    request<AjaxResult, any>({
      url: `/selling/moveBatch`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 商品模块
   * @name ImportS3SellingWare
   * @summary 批量导入S3商品
   * @request POST:/selling/importS3SellingWare
   */
  importS3SellingWare = (
    data: {
      /** @format binary */
      file?: File
    },
    configs = {}
  ) =>
    request<AjaxResult, any>({
      url: `/selling/importS3SellingWare`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 商品模块
   * @name GetSellingWareList
   * @summary 获取商品列表(不分页)
   * @request POST:/selling/getSellingWareList
   */
  getSellingWareList = (data: ProductSellingWareQo, configs = {}) =>
    request<AjaxResult, any>({
      url: `/selling/getSellingWareList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 商品模块
   * @name GetSellingWareListByUser
   * @summary 获取商品属性分类列表
   * @request POST:/selling/getSellingWareListByUser
   */
  getSellingWareListByUser = (configs = {}) =>
    request<AjaxResult, any>({
      url: `/selling/getSellingWareListByUser`,
      method: 'POST',
      ...configs
    })
  /**
   * No description
   *
   * @tags 商品模块
   * @name GetSellingWareDetails
   * @summary 获取商品详情
   * @request POST:/selling/getSellingWareDetails
   */
  getSellingWareDetails = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/selling/getSellingWareDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 商品模块
   * @name GetSellingWareDetailsV2
   * @summary 获取商品详情V2
   * @request POST:/selling/getSellingWareDetailsV2
   */
  getSellingWareDetailsV2 = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/selling/getSellingWareDetailsV2`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 商品模块
   * @name GetSellingWareByCode
   * @summary 获取商品列表(根据code)
   * @request POST:/selling/getSellingWareByCode
   */
  getSellingWareByCode = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/selling/getSellingWareByCode`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 商品模块
   * @name GetSellingWareByCategory
   * @summary 获取商品列表(Category)
   * @request POST:/selling/getSellingWareByCategory
   */
  getSellingWareByCategory = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/selling/getSellingWareByCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 商品模块
   * @name GetList
   * @summary 获取商品列表
   * @request POST:/selling/getList
   */
  getList = (data: ProductSellingWareQo, configs = {}) =>
    request<AjaxResult, any>({
      url: `/selling/getList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 商品模块
   * @name GetCategory
   * @summary 获取商品属性分类列表
   * @request POST:/selling/getCategory
   */
  getCategory = (configs = {}) =>
    request<AjaxResult, any>({
      url: `/selling/getCategory`,
      method: 'POST',
      ...configs
    })
  /**
   * No description
   *
   * @tags 商品模块
   * @name DeleteCategory
   * @summary 删除商品属性分类
   * @request POST:/selling/deleteCategory
   */
  deleteCategory = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/selling/deleteCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 商品模块
   * @name DelSellingWare
   * @summary 批量删除商品
   * @request POST:/selling/delSellingWare
   */
  delSellingWare = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/selling/delSellingWare`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 商品模块
   * @name Test
   * @request GET:/selling/getSdProductDTO
   */
  test = (configs = {}) =>
    request<AjaxResult, any>({
      url: `/selling/getSdProductDTO`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 商品模块
   * @name GetOriginalCategory
   * @summary 获取原始商品分类列表
   * @request GET:/selling/getOriginalCategory
   */
  getOriginalCategory = (configs = {}) =>
    request<AjaxResult, any>({
      url: `/selling/getOriginalCategory`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 商品模块
   * @name GetMarketCategory
   * @summary 获取商城商品分类列表
   * @request GET:/selling/getMarketCategory
   */
  getMarketCategory = (
    query: {
      /** @format int32 */
      status: number
    },
    configs = {}
  ) =>
    request<AjaxResult, any>({
      url: `/selling/getMarketCategory`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 商品模块
   * @name GetChildCategory
   * @summary 获取分类及其下面子分类
   * @request GET:/selling/getChildCategory
   */
  getChildCategory = (
    query: {
      conditions: string
    },
    configs = {}
  ) =>
    request<AjaxResult, any>({
      url: `/selling/getChildCategory`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new SellingAPI()
