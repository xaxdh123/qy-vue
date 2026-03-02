import type { AjaxResult, BasePage, CoverAttrDto } from './data-contracts'
import request from './http-client'

class CoverAPI {
  /**
   * No description
   *
   * @tags 属性覆盖
   * @name GetAttrAssociationObj
   * @summary 获取属性关联对象
   * @request POST:/cover/getAttrAssociationObj
   */
  getAttrAssociationObj = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/cover/getAttrAssociationObj`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 属性覆盖
   * @name CoverAssociationObj
   * @summary 同步属性关联对象
   * @request POST:/cover/coverAssociationObj
   */
  coverAssociationObj = (data: CoverAttrDto, configs = {}) =>
    request<AjaxResult, any>({
      url: `/cover/coverAssociationObj`,
      method: 'POST',
      ...configs,
      data: data
    })
}

export default new CoverAPI()
