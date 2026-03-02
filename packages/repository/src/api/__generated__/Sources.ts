/* eslint-disable */
/* tslint:disable */

import type {
  BasePage,
  RListWmsSourcesCategory,
  RListWmsSourcesMainDto,
  RObject,
  RPageWmsSourcesMainVo,
  RWarehouseCount,
  WmsSourcesCategory,
  WmsSourcesMain,
  WmsSourcesMainQo,
  WmsSourcesMainVo
} from './data-contracts'
import request from './http-client'

class SourcesAPI {
  /**
   * No description
   *
   * @tags 货品模块
   * @name UpdateWmsSourcesMain
   * @summary 更新货品
   * @request POST:/sources/updateWmsSourcesMain
   */
  updateWmsSourcesMain = (data: WmsSourcesMainVo) =>
    request<RObject, any>({
      url: `/sources/updateWmsSourcesMain`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 货品模块
   * @name UpdateCategory
   * @summary 修改仓库货品属性分类
   * @request POST:/sources/updateCategory
   */
  updateCategory = (data: WmsSourcesCategory) =>
    request<RObject, any>({
      url: `/sources/updateCategory`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 货品模块
   * @name SaveWmsSourcesMain
   * @summary 新增货品
   * @request POST:/sources/saveWmsSourcesMain
   */
  saveWmsSourcesMain = (data: WmsSourcesMainVo) =>
    request<RObject, any>({
      url: `/sources/saveWmsSourcesMain`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 货品模块
   * @name SaveCategory
   * @summary 新增仓库货品属性分类列表
   * @request POST:/sources/saveCategory
   */
  saveCategory = (data: WmsSourcesCategory) =>
    request<RObject, any>({
      url: `/sources/saveCategory`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 货品模块
   * @name GetWmsSourcesMainBySku
   * @summary 根据sku获取货品
   * @request POST:/sources/getWmsSourcesMainBySku
   */
  getWmsSourcesMainBySku = (data: string[]) =>
    request<RListWmsSourcesMainDto, any>({
      url: `/sources/getWmsSourcesMainBySku`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 货品模块
   * @name GetList
   * @summary 仓库货品列表
   * @request POST:/sources/getList
   */
  getList = (data: WmsSourcesMainQo) =>
    request<RPageWmsSourcesMainVo, any>({
      url: `/sources/getList`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 货品模块
   * @name GetCategory
   * @summary 获取仓库货品属性分类列表
   * @request POST:/sources/getCategory
   */
  getCategory = () =>
    request<RListWmsSourcesCategory, any>({
      url: `/sources/getCategory`,
      method: 'POST'
    })
  /**
   * No description
   *
   * @tags 货品模块
   * @name EmptyInventory
   * @summary 清空货品库存
   * @request POST:/sources/emptyInventory
   */
  emptyInventory = (data: WmsSourcesMain) =>
    request<RObject, any>({
      url: `/sources/emptyInventory`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 货品模块
   * @name DeleteWmsSourcesMain
   * @summary 删除仓库货品
   * @request POST:/sources/deleteWmsSourcesMain
   */
  deleteWmsSourcesMain = (data: string[]) =>
    request<RObject, any>({
      url: `/sources/deleteWmsSourcesMain`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 货品模块
   * @name DeleteCategory
   * @summary 删除仓库货品属性分类
   * @request POST:/sources/deleteCategory
   */
  deleteCategory = (data: BasePage) =>
    request<RObject, any>({
      url: `/sources/deleteCategory`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 货品模块
   * @name GetWarehouseCount
   * @summary 新增仓库货品属性分类列表
   * @request GET:/sources/getWarehouseCount
   */
  getWarehouseCount = () =>
    request<RWarehouseCount, any>({
      url: `/sources/getWarehouseCount`,
      method: 'GET'
    })
  /**
   * No description
   *
   * @tags 货品模块
   * @name GetChildCategory
   * @summary 获取分类及其下面子分类
   * @request GET:/sources/getChildCategory
   */
  getChildCategory = (query: { conditions: string }) =>
    request<RListWmsSourcesCategory, any>({
      url: `/sources/getChildCategory`,
      method: 'GET',
      params: query
    })
}

export default new SourcesAPI()
