import type {
  AjaxResult,
  BaseList,
  BasePage,
  ProductOriginMaterialCategory,
  ProductOriginMaterialSpuVo
} from './data-contracts'
import request from './http-client'

class MaterialAPI {
  /**
   * No description
   *
   * @tags 材质属性模型模块
   * @name UpdateMaterial
   * @summary 修改材质
   * @request POST:/material/updateMaterial
   */
  updateMaterial = (data: ProductOriginMaterialSpuVo, configs = {}) =>
    request<AjaxResult, any>({
      url: `/material/updateMaterial`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 材质属性模型模块
   * @name UpdateMaterialV2
   * @summary 修改材质2
   * @request POST:/material/updateMaterialV2
   */
  updateMaterialV2 = (data: ProductOriginMaterialSpuVo, configs = {}) =>
    request<AjaxResult, any>({
      url: `/material/updateMaterialV2`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 材质属性模型模块
   * @name UpMaterialCategory
   * @summary 编辑材质属性分类
   * @request POST:/material/upMaterialCategory
   */
  upMaterialCategory = (data: ProductOriginMaterialCategory, configs = {}) =>
    request<AjaxResult, any>({
      url: `/material/upMaterialCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 材质属性模型模块
   * @name SyncSpu
   * @summary 同步spu
   * @request POST:/material/syncSpu
   */
  syncSpu = (data: string, configs = {}) =>
    request<AjaxResult, any>({
      url: `/material/syncSpu`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 材质属性模型模块
   * @name SaveMaterial
   * @summary 新增材质
   * @request POST:/material/saveMaterial
   */
  saveMaterial = (data: ProductOriginMaterialSpuVo, configs = {}) =>
    request<AjaxResult, any>({
      url: `/material/saveMaterial`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 材质属性模型模块
   * @name SaveMaterialCategory
   * @summary 新增材质属性分类
   * @request POST:/material/saveMaterialCategory
   */
  saveMaterialCategory = (data: ProductOriginMaterialCategory, configs = {}) =>
    request<AjaxResult, any>({
      url: `/material/saveMaterialCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 材质属性模型模块
   * @name RemoveSpu
   * @summary 真删除spu
   * @request POST:/material/removeSpu
   */
  removeSpu = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/material/removeSpu`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 材质属性模型模块
   * @name ReductionSpu
   * @summary 还原spu
   * @request POST:/material/reductionSpu
   */
  reductionSpu = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/material/reductionSpu`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 材质属性模型模块
   * @name MoveBatch
   * @summary 批量修改属性分类
   * @request POST:/material/moveBatch
   */
  moveBatch = (data: BaseList, configs = {}) =>
    request<AjaxResult, any>({
      url: `/material/moveBatch`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 材质属性模型模块
   * @name GetSpuNameByCode
   * @summary 根据spucode查name
   * @request POST:/material/getSpuNameByCode
   */
  getSpuNameByCode = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/material/getSpuNameByCode`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 材质属性模型模块
   * @name GetSpuBySku
   * @summary 根据sku获取spu
   * @request POST:/material/getSpuBySku
   */
  getSpuBySku = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/material/getSpuBySku`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 材质属性模型模块
   * @name GetSpuBySkuName
   * @summary 根据skuName获取spu
   * @request POST:/material/getSpuBySkuName
   */
  getSpuBySkuName = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/material/getSpuBySkuName`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 材质属性模型模块
   * @name GetMaterialPage
   * @summary 获取材质
   * @request POST:/material/getMaterialPage
   */
  getMaterialPage = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/material/getMaterialPage`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 材质属性模型模块
   * @name GetMaterialList
   * @summary 获取材质spu属性列表
   * @request POST:/material/getMaterialList
   */
  getMaterialList = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/material/getMaterialList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 材质属性模型模块
   * @name GetMaterialDetails
   * @summary 获取材质详情
   * @request POST:/material/getMaterialDetails
   */
  getMaterialDetails = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/material/getMaterialDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 材质属性模型模块
   * @name GetMaterialDetailsAndAttr
   * @summary 获取材质详情包含属性
   * @request POST:/material/getMaterialDetailsAndAttr
   */
  getMaterialDetailsAndAttr = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/material/getMaterialDetailsAndAttr`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 材质属性模型模块
   * @name GetCategory
   * @summary 获取材质属性分类列表
   * @request POST:/material/getMaterialCategory
   */
  getCategory = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/material/getMaterialCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 材质属性模型模块
   * @name DeleteMaterialCategory
   * @summary 删除材质属性分类
   * @request POST:/material/deleteMaterialCategory
   */
  deleteMaterialCategory = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/material/deleteMaterialCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 材质属性模型模块
   * @name DelMaterialSpu
   * @summary 批量删除材质Spu
   * @request POST:/material/delMaterialSpu
   */
  delMaterialSpu = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/material/delMaterialSpu`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 材质属性模型模块
   * @name DelMaterialSku
   * @summary 删除材质Sku
   * @request POST:/material/delMaterialSku
   */
  delMaterialSku = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/material/delMaterialSku`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 材质属性模型模块
   * @name GetStandbySkuBySkuCode
   * @summary 获取材质详情
   * @request GET:/material/getStandbySkuBySkuCode
   */
  getStandbySkuBySkuCode = (
    query: {
      code: string
    },
    configs = {}
  ) =>
    request<AjaxResult, any>({
      url: `/material/getStandbySkuBySkuCode`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 材质属性模型模块
   * @name GetChildCategory
   * @summary 获取分类及其下面子分类
   * @request GET:/material/getChildCategory
   */
  getChildCategory = (
    query: {
      conditions: string
    },
    configs = {}
  ) =>
    request<AjaxResult, any>({
      url: `/material/getChildCategory`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new MaterialAPI()
