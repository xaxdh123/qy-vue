import type {
  ProduceFlowProductCraft,
  ProduceFlowProductProd,
  RObject,
  RepairOrderDto,
  UpdateMaterialAttrDto
} from './data-contracts'
import request from './http-client'

class MainAPI {
  /**
   * No description
   *
   * @tags 货品属性模块
   * @name UpdateProductCraftAttr
   * @summary 批量更新工艺属性
   * @request POST:/main/updateProductCraftAttr
   */
  updateProductCraftAttr = (data: ProduceFlowProductCraft[], configs = {}) =>
    request<RObject, any>({
      url: `/main/updateProductCraftAttr`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 货品属性模块
   * @name UpdateProd
   * @summary 更新货品属性
   * @request POST:/main/updateProd
   */
  updateProd = (data: ProduceFlowProductProd, configs = {}) =>
    request<RObject, any>({
      url: `/main/updateProd`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 货品属性模块
   * @name UpdateMaterialAttr
   * @summary 修改部件材料属性
   * @request POST:/main/updateMaterialAttr
   */
  updateMaterialAttr = (data: UpdateMaterialAttrDto, configs = {}) =>
    request<RObject, any>({
      url: `/main/updateMaterialAttr`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 货品属性模块
   * @name RepairOrderProd
   * @summary 补单新增部件
   * @request POST:/main/repairOrderProd
   */
  repairOrderProd = (data: RepairOrderDto, configs = {}) =>
    request<RObject, any>({
      url: `/main/repairOrderProd`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 货品属性模块
   * @name GetProductByProdId
   * @summary 获取部件详情
   * @request POST:/main/getProductByProdId
   */
  getProductByProdId = (data: number[], configs = {}) =>
    request<RObject, any>({
      url: `/main/getProductByProdId`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 货品属性模块
   * @name GetProductByFlow
   * @summary 获取货品部件,根据大单号
   * @request POST:/main/getProductByFlow
   */
  getProductByFlow = (data: string[], configs = {}) =>
    request<RObject, any>({
      url: `/main/getProductByFlow`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 货品属性模块
   * @name GetProductAttr
   * @summary 获取货品属性
   * @request POST:/main/getProductAttr
   */
  getProductAttr = (data: number[], configs = {}) =>
    request<RObject, any>({
      url: `/main/getProductAttr`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 货品属性模块
   * @name GetProductAttrByFlow
   * @summary 获取货品属性,根据大单号
   * @request POST:/main/getProductAttrByFlow
   */
  getProductAttrByFlow = (data: string[], configs = {}) =>
    request<RObject, any>({
      url: `/main/getProductAttrByFlow`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 货品属性模块
   * @name GetAvailableProd
   * @summary 获取可排单货品(首次)
   * @request POST:/main/getAvailableProd
   */
  getAvailableProd = (data: string[], configs = {}) =>
    request<RObject, any>({
      url: `/main/getAvailableProd`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 货品属性模块
   * @name GetAvailableProdRe
   * @summary 获取可排单货品(二次)
   * @request POST:/main/getAvailableProdRe
   */
  getAvailableProdRe = (data: string[], configs = {}) =>
    request<RObject, any>({
      url: `/main/getAvailableProdRe`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 货品属性模块
   * @name DelSemiFinishedProd
   * @summary 删除部件
   * @request POST:/main/delSemiFinishedProd
   */
  delSemiFinishedProd = (data: ProduceFlowProductProd, configs = {}) =>
    request<RObject, any>({
      url: `/main/delSemiFinishedProd`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 货品属性模块
   * @name DelRepairOrderProd
   * @summary 删除补单部件
   * @request POST:/main/delRepairOrderProd
   */
  delRepairOrderProd = (data: number[], configs = {}) =>
    request<RObject, any>({
      url: `/main/delRepairOrderProd`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 货品属性模块
   * @name AddSemiFinishedProd
   * @summary 新增部件
   * @request POST:/main/addSemiFinishedProd
   */
  addSemiFinishedProd = (data: ProduceFlowProductProd, configs = {}) =>
    request<RObject, any>({
      url: `/main/addSemiFinishedProd`,
      method: 'POST',
      ...configs,
      data: data
    })
}

export default new MainAPI()
