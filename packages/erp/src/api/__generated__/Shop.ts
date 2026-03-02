import type {
  BasePage,
  ErpShop,
  ErpShopDto,
  ErpShopEmployeeExpireRel,
  ErpShopOrderCountDTO,
  ErpShopQo,
  RErpShopVo,
  RListErpShop,
  RListErpUserShop,
  RObject,
  RPageErpShop
} from './data-contracts'
import request from './http-client'

class ShopAPI {
  /**
   * No description
   *
   * @tags 店铺模块
   * @name UpdateErpShop
   * @summary 更新店铺
   * @request POST:/shop/updateErpShop
   */
  updateErpShop = (data: ErpShopDto, configs = {}) =>
    request<RObject, any>({
      url: `/shop/updateErpShop`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 店铺模块
   * @name SetShopEmployeeExpireTime
   * @summary 设置店铺员工过期时间
   * @request POST:/shop/setShopEmployeeExpireTime
   */
  setShopEmployeeExpireTime = (data: ErpShopEmployeeExpireRel, configs = {}) =>
    request<RObject, any>({
      url: `/shop/setShopEmployeeExpireTime`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 店铺模块
   * @name SaveErpShop
   * @summary 新增店铺
   * @request POST:/shop/saveErpShop
   */
  saveErpShop = (data: ErpShopDto, configs = {}) =>
    request<RObject, any>({
      url: `/shop/saveErpShop`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 店铺模块
   * @name GetUserByShopId
   * @summary 获取用户根据店铺id
   * @request POST:/shop/getUserByShopId
   */
  getUserByShopId = (data: string[], configs = {}) =>
    request<RListErpUserShop, any>({
      url: `/shop/getUserByShopId`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 店铺模块
   * @name GetShopReportData
   * @summary 获取店铺报表看板数据
   * @request POST:/shop/getShopReportData
   */
  getShopReportData = (data: BasePage, configs = {}) =>
    request<RObject, any>({
      url: `/shop/getShopReportData`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 店铺模块
   * @name GetShopOrderCountData
   * @summary 获取店铺订单统计数据
   * @request POST:/shop/getShopOrderSummaryData
   */
  getShopOrderCountData = (data: ErpShopOrderCountDTO, configs = {}) =>
    request<RObject, any>({
      url: `/shop/getShopOrderSummaryData`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 店铺模块
   * @name GetShopOrderPage
   * @summary 获取店铺订单列表
   * @request POST:/shop/getShopOrderPage
   */
  getShopOrderPage = (data: BasePage, configs = {}) =>
    request<RObject, any>({
      url: `/shop/getShopOrderPage`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 店铺模块
   * @name GetShopFinance
   * @summary 获取店铺财务列表
   * @request POST:/shop/getShopFinance
   */
  getShopFinance = (data: BasePage, configs = {}) =>
    request<RObject, any>({
      url: `/shop/getShopFinance`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 店铺模块
   * @name GetErpShopList
   * @summary 获取店铺列表
   * @request POST:/shop/getErpShopList
   */
  getErpShopList = (data: ErpShopQo, configs = {}) =>
    request<RPageErpShop, any>({
      url: `/shop/getErpShopList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 店铺模块
   * @name GetErpShopFormula
   * @summary 店铺利润报表
   * @request POST:/shop/getErpShopFormula
   */
  getErpShopFormula = (data: ErpShop, configs = {}) =>
    request<RObject, any>({
      url: `/shop/getErpShopFormula`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 店铺模块
   * @name GetErpShopDetail
   * @summary 店铺详情
   * @request POST:/shop/getErpShopDetail
   */
  getErpShopDetail = (data: ErpShop, configs = {}) =>
    request<RErpShopVo, any>({
      url: `/shop/getErpShopDetail`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 店铺模块
   * @name ExportData
   * @summary 导出店铺财务列表
   * @request POST:/shop/exportShopFinance
   */
  exportData = (data: BasePage, configs = {}) =>
    request<void, any>({
      url: `/shop/exportShopFinance`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 店铺模块
   * @name DelErpShop
   * @summary 删除店铺
   * @request POST:/shop/delErpShop
   */
  delErpShop = (data: string[], configs = {}) =>
    request<RObject, any>({
      url: `/shop/delErpShop`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 店铺模块
   * @name GetUserShops
   * @summary 获取用户店铺
   * @request GET:/shop/getUserShops
   */
  getUserShops = (configs = {}) =>
    request<RListErpShop, any>({
      url: `/shop/getUserShops`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 店铺模块
   * @name GetErpShop
   * @request GET:/shop/getErpShop
   */
  getErpShop = (configs = {}) =>
    request<RObject, any>({
      url: `/shop/getErpShop`,
      method: 'GET',
      ...configs
    })
}

export default new ShopAPI()
