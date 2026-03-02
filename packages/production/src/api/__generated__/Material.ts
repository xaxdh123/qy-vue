import type {
  DeleteMerchantMaterialsMapDTO,
  MerchantMaterialSPageQo,
  ProduceMaterialQo,
  RObject,
  SaveMaterialMerchantDTO
} from './data-contracts'
import request from './http-client'

class MaterialAPI {
  /**
   * No description
   *
   * @tags 材料
   * @name SaveMaterialMerchant
   * @summary 关联物料和供应商
   * @request POST:/material/saveMaterialMerchant
   */
  saveMaterialMerchant = (data: SaveMaterialMerchantDTO, configs = {}) =>
    request<RObject, any>({
      url: `/material/saveMaterialMerchant`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 材料
   * @name SaveMaterial
   * @summary 获取指定物料下的所有供应商
   * @request POST:/material/getMerchantOnMaterialPage
   */
  saveMaterial = (data: ProduceMaterialQo, configs = {}) =>
    request<RObject, any>({
      url: `/material/getMerchantOnMaterialPage`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 材料
   * @name GetMerchantMaterialsPage
   * @summary 分页查询所有物料和供应商的关联关系
   * @request POST:/material/getMerchantMaterialsPage
   */
  getMerchantMaterialsPage = (data: MerchantMaterialSPageQo, configs = {}) =>
    request<RObject, any>({
      url: `/material/getMerchantMaterialsPage`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 材料
   * @name DeleteMerchantMaterialsMap
   * @summary 解绑供应商和物料的关系
   * @request POST:/material/deleteMerchantMaterialsMap
   */
  deleteMerchantMaterialsMap = (data: DeleteMerchantMaterialsMapDTO, configs = {}) =>
    request<RObject, any>({
      url: `/material/deleteMerchantMaterialsMap`,
      method: 'POST',
      ...configs,
      data: data
    })
}

export default new MaterialAPI()
