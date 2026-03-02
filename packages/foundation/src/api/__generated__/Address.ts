import type { AjaxResult, BasePage, FactoryAddressInfo } from './data-contracts'
import request from './http-client'

class AddressAPI {
  /**
   * No description
   *
   * @tags 工厂模块
   * @name UpdateAddress
   * @summary 修改工厂地址
   * @request POST:/address/updateAddress
   */
  updateAddress = (data: FactoryAddressInfo, configs = {}) =>
    request<AjaxResult, any>({
      url: `/address/updateAddress`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 工厂模块
   * @name SaveAddress
   * @summary 新增工厂地址
   * @request POST:/address/saveAddress
   */
  saveAddress = (data: FactoryAddressInfo, configs = {}) =>
    request<AjaxResult, any>({
      url: `/address/saveAddress`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 工厂模块
   * @name RemoveAddress
   * @summary 真删除工厂地址
   * @request POST:/address/removeAddress
   */
  removeAddress = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/address/removeAddress`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 工厂模块
   * @name ReductionAddress
   * @summary 还原工厂地址
   * @request POST:/address/reductionAddress
   */
  reductionAddress = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/address/reductionAddress`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 工厂模块
   * @name GetDetails
   * @summary 获取地址详情
   * @request POST:/address/getDetails
   */
  getDetails = (data: FactoryAddressInfo, configs = {}) =>
    request<AjaxResult, any>({
      url: `/address/getDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 工厂模块
   * @name GetAddressList
   * @summary 获取工厂地址列表
   * @request POST:/address/getAddressList
   */
  getAddressList = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/address/getAddressList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 工厂模块
   * @name DeleteAddress
   * @summary 批量删除工厂地址
   * @request POST:/address/deleteAddress
   */
  deleteAddress = (data: number[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/address/deleteAddress`,
      method: 'POST',
      ...configs,
      data: data
    })
}

export default new AddressAPI()
