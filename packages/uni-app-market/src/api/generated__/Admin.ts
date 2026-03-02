import type {
  BasePage,
  GlobalConfig,
  JsonNode,
  LogisticsCalc,
  MarketAfterSaleDealRecord,
  MarketAfterSaleDealRecordVo,
  MarketAfterSaleDealRefund,
  MarketAfterSaleOrder,
  MarketAfterSaleOrderDto,
  MarketAfterSaleOrderQo,
  MarketLogisticsOrder,
  MarketLogisticsOrderQo,
  MarketLogisticsSubOrder,
  MarketManagePic,
  MarketManagePicQo,
  MarketManagePicVo,
  MarketOrderQuoteQo,
  MarketOrderSnapQuote,
  MarketSystemOrderMain,
  MarketSystemOrderQo,
  MarketSystemOrderWare,
  MarketUserInfo,
  MarketUserInfoQo,
  MarketVisibleWares,
  MarketVisibleWaresQo,
  ProductSellingWareQo,
  RJsonNode,
  RListGlobalConfig,
  RMarketCount,
  RMarketLogisticsOrder,
  RMarketSystemOrderMainVo,
  RObject,
  RPageMarketLogisticsOrderVo,
  RPageMarketManagePicVo,
  RPageMarketSystemOrderMain
} from './data-contracts'
import request from './http-client'

class AdminAPI {
  /**
   * No description
   *
   * @tags 商品模块(后台)
   * @name Upload
   * @summary 上传商品图片
   * @request POST:/admin/sellingWare/upload
   */
  upload = (query: { multipartFiles: File[] }) =>
    request<JsonNode, any>({
      url: `/admin/sellingWare/upload`,
      method: 'POST',
      params: query
    })
  /**
   * No description
   *
   * @tags 商品模块(后台)
   * @name LogisticsCalc
   * @summary 物流资费计算
   * @request POST:/admin/sellingWare/logisticsCalc
   */
  logisticsCalc = (data: LogisticsCalc) =>
    request<JsonNode, any>({
      url: `/admin/sellingWare/logisticsCalc`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 商品模块(后台)
   * @name GetSellingWareList
   * @summary 获取商品列表
   * @request POST:/admin/sellingWare/getSellingWareList
   */
  getSellingWareList = (data: ProductSellingWareQo) =>
    request<JsonNode, any>({
      url: `/admin/sellingWare/getSellingWareList`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 商品模块(后台)
   * @name GetSellingWareDetails
   * @summary 获取商品详情
   * @request POST:/admin/sellingWare/getSellingWareDetails
   */
  getSellingWareDetails = (data: BasePage) =>
    request<JsonNode, any>({
      url: `/admin/sellingWare/getSellingWareDetails`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(后台)
   * @name WxRefund
   * @summary 微信退款
   * @request POST:/admin/order/wxRefund
   */
  wxRefund = (data: MarketAfterSaleDealRefund) =>
    request<RObject, any>({
      url: `/admin/order/wxRefund`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 用户模块(后台)
   * @name UpdateUserVisibleWares
   * @summary 修改用户可见商品设置
   * @request POST:/admin/order/updateUserVisibleWares
   */
  updateUserVisibleWares = (data: MarketVisibleWares) =>
    request<RObject, any>({
      url: `/admin/order/updateUserVisibleWares`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 用户模块(后台)
   * @name UpdateUserInfo
   * @summary 更新用户信息
   * @request POST:/admin/order/updateUserInfo
   */
  updateUserInfo = (data: MarketUserInfo) =>
    request<RObject, any>({
      url: `/admin/order/updateUserInfo`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(后台)
   * @name UpdatePayAmount
   * @summary 修改订单金额
   * @request POST:/admin/order/updatePayAmount
   */
  updatePayAmount = (data: MarketSystemOrderMain) =>
    request<RObject, any>({
      url: `/admin/order/updatePayAmount`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(后台)
   * @name UpdateOrderFile
   * @summary 更新订单文件地址
   * @request POST:/admin/order/updateOrderFile
   */
  updateOrderFile = (data: MarketSystemOrderWare) =>
    request<RObject, any>({
      url: `/admin/order/updateOrderFile`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(后台)
   * @name UpdateOrderAddress
   * @summary 更新订单地址
   * @request POST:/admin/order/updateOrderAddress
   */
  updateOrderAddress = (data: MarketSystemOrderMain) =>
    request<RObject, any>({
      url: `/admin/order/updateOrderAddress`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(后台)
   * @name UpdateDealRecord
   * @summary 修改售后操作单
   * @request POST:/admin/order/updateDealRecord
   */
  updateDealRecord = (data: MarketAfterSaleDealRecord) =>
    request<RObject, any>({
      url: `/admin/order/updateDealRecord`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(后台)
   * @name SubmitShipment
   * @summary 提交发货
   * @request POST:/admin/order/submitShipment
   */
  submitShipment = (data: MarketLogisticsOrder) =>
    request<RObject, any>({
      url: `/admin/order/submitShipment`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(后台)
   * @name SubmitProduction
   * @summary 提交生产
   * @request POST:/admin/order/submitProduction
   */
  submitProduction = (data: MarketSystemOrderMain) =>
    request<RObject, any>({
      url: `/admin/order/submitProduction`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 用户模块(后台)
   * @name SelectUserByRoleKey
   * @summary 获取user用户列表
   * @request POST:/admin/order/selectUserByRoleKey
   */
  selectUserByRoleKey = (data: BasePage) =>
    request<JsonNode, any>({
      url: `/admin/order/selectUserByRoleKey`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(后台)
   * @name SaveDealRecord
   * @summary 保存售后操作单
   * @request POST:/admin/order/saveDealRecord
   */
  saveDealRecord = (data: MarketAfterSaleDealRecordVo) =>
    request<RObject, any>({
      url: `/admin/order/saveDealRecord`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(后台)
   * @name SaveAfterSaleOrder
   * @summary 创建售后单
   * @request POST:/admin/order/saveAfterSaleOrder
   */
  saveAfterSaleOrder = (data: MarketAfterSaleOrderDto) =>
    request<RObject, any>({
      url: `/admin/order/saveAfterSaleOrder`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 用户模块(后台)
   * @name GetVisibleWaresDetails
   * @summary 获取用户可见商品设置
   * @request POST:/admin/order/getVisibleWaresDetails
   */
  getVisibleWaresDetails = (data: BasePage) =>
    request<RObject, any>({
      url: `/admin/order/getVisibleWaresDetails`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 用户模块(后台)
   * @name GetUserVisibleWares
   * @summary 获取用户可见商品设置
   * @request POST:/admin/order/getUserVisibleWares
   */
  getUserVisibleWares = (data: MarketVisibleWaresQo) =>
    request<RObject, any>({
      url: `/admin/order/getUserVisibleWares`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 用户模块(后台)
   * @name GetUserList
   * @summary 获取user用户列表
   * @request POST:/admin/order/getUserList
   */
  getUserList = (data: MarketUserInfoQo) =>
    request<RObject, any>({
      url: `/admin/order/getUserList`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 用户模块(后台)
   * @name GetUserById
   * @request POST:/admin/order/getUserById
   */
  getUserById = (data: BasePage) =>
    request<RJsonNode, any>({
      url: `/admin/order/getUserById`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(后台)
   * @name GetSaleOrderList
   * @summary 获取售后单列表
   * @request POST:/admin/order/getSaleOrderList
   */
  getSaleOrderList = (data: MarketAfterSaleOrderQo) =>
    request<RObject, any>({
      url: `/admin/order/getSaleOrderList`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(后台)
   * @name GetSaleOrderExport
   * @summary 售后单Excel导出
   * @request POST:/admin/order/getSaleOrderExport
   */
  getSaleOrderExport = (data: MarketAfterSaleOrderQo) =>
    request<void, any>({
      url: `/admin/order/getSaleOrderExport`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(后台)
   * @name GetSaleOrderDetails
   * @summary 获取售后单详情
   * @request POST:/admin/order/getSaleOrderDetails
   */
  getSaleOrderDetails = (data: MarketAfterSaleOrder) =>
    request<RObject, any>({
      url: `/admin/order/getSaleOrderDetails`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(后台)
   * @name GetQuoteDetail
   * @summary 获取报价详情
   * @request POST:/admin/order/getQuoteDetail
   */
  getQuoteDetail = (data: MarketOrderSnapQuote) =>
    request<RObject, any>({
      url: `/admin/order/getQuoteDetail`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(后台)
   * @name GetQuoteDetailList
   * @summary 获取报价详情列表
   * @request POST:/admin/order/getQuoteDetailList
   */
  getQuoteDetailList = (data: MarketOrderQuoteQo) =>
    request<RObject, any>({
      url: `/admin/order/getQuoteDetailList`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(后台)
   * @name GetOrderMainAllList
   * @summary 订单列表
   * @request POST:/admin/order/getOrderMainList
   */
  getOrderMainAllList = (data: MarketSystemOrderQo) =>
    request<RPageMarketSystemOrderMain, any>({
      url: `/admin/order/getOrderMainList`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(后台)
   * @name GetOrderMainDetails
   * @summary 获取订单详情
   * @request POST:/admin/order/getOrderMainDetails
   */
  getOrderMainDetails = (data: MarketSystemOrderMain) =>
    request<RMarketSystemOrderMainVo, any>({
      url: `/admin/order/getOrderMainDetails`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(后台)
   * @name GetOrderExport
   * @summary 订单Excel导出
   * @request POST:/admin/order/getOrderExport
   */
  getOrderExport = (data: MarketSystemOrderQo) =>
    request<void, any>({
      url: `/admin/order/getOrderExport`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(后台)
   * @name GetMarketCount
   * @summary 获取分销面板
   * @request POST:/admin/order/getMarketCount
   */
  getMarketCount = () =>
    request<RMarketCount, any>({
      url: `/admin/order/getMarketCount`,
      method: 'POST'
    })
  /**
   * No description
   *
   * @tags 订单模块(后台)
   * @name GetLogisticsOrderList
   * @summary 获取物流单号列表
   * @request POST:/admin/order/getLogisticsOrderList
   */
  getLogisticsOrderList = (data: MarketLogisticsOrderQo) =>
    request<RPageMarketLogisticsOrderVo, any>({
      url: `/admin/order/getLogisticsOrderList`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(后台)
   * @name GetLogisticsOrderByNo
   * @summary 获取物流单根据主订单号
   * @request POST:/admin/order/getLogisticsOrderByNo
   */
  getLogisticsOrderByNo = (data: MarketSystemOrderMain) =>
    request<RMarketLogisticsOrder, any>({
      url: `/admin/order/getLogisticsOrderByNo`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(后台)
   * @name GetDealTemplate
   * @summary 获取售后单关联单模板
   * @request POST:/admin/order/getDealTemplate
   */
  getDealTemplate = (data: MarketAfterSaleDealRecordVo) =>
    request<RObject, any>({
      url: `/admin/order/getDealTemplate`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(后台)
   * @name GetAddressList
   * @summary 获取退货地址
   * @request POST:/admin/order/getAddressList
   */
  getAddressList = (data: BasePage) =>
    request<JsonNode, any>({
      url: `/admin/order/getAddressList`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(后台)
   * @name CheckWarehouse
   * @summary 确认仓库
   * @request POST:/admin/order/checkWarehouse
   */
  checkWarehouse = (data: MarketAfterSaleOrder) =>
    request<RObject, any>({
      url: `/admin/order/checkWarehouse`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 用户模块(后台)
   * @name AddUserVisibleWares
   * @summary 新增用户可见商品设置
   * @request POST:/admin/order/addUserVisibleWares
   */
  addUserVisibleWares = (data: MarketVisibleWares) =>
    request<RObject, any>({
      url: `/admin/order/addUserVisibleWares`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(后台)
   * @name AddLogisticsSub
   * @summary 新增包裹
   * @request POST:/admin/order/addLogisticsSub
   */
  addLogisticsSub = (data: MarketLogisticsSubOrder) =>
    request<RObject, any>({
      url: `/admin/order/addLogisticsSub`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 系统配置(后台)
   * @name UpdatePic
   * @summary 更新系统图片
   * @request POST:/admin/manage/updatePic
   */
  updatePic = (data: MarketManagePicVo) =>
    request<RObject, any>({
      url: `/admin/manage/updatePic`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 系统配置(后台)
   * @name GetPicList
   * @summary 获取系统图片列表
   * @request POST:/admin/manage/getPicList
   */
  getPicList = (data: MarketManagePicQo) =>
    request<RPageMarketManagePicVo, any>({
      url: `/admin/manage/getPicList`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 系统配置(后台)
   * @name GetPicDetails
   * @summary 系统图片详情
   * @request POST:/admin/manage/getPicDetails
   */
  getPicDetails = (data: MarketManagePic) =>
    request<RObject, any>({
      url: `/admin/manage/getPicDetails`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 系统配置(后台)
   * @name DeletePic
   * @summary 删除系统图片
   * @request POST:/admin/manage/deletePic
   */
  deletePic = (data: string[]) =>
    request<RObject, any>({
      url: `/admin/manage/deletePic`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 系统配置(后台)
   * @name AddPic
   * @summary 新增系统图片
   * @request POST:/admin/manage/addPic
   */
  addPic = (data: MarketManagePicVo) =>
    request<RObject, any>({
      url: `/admin/manage/addPic`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 全局配置模块(后台)
   * @name UpdateConfig
   * @request POST:/admin/global/updateConfig
   */
  updateConfig = (data: GlobalConfig) =>
    request<RObject, any>({
      url: `/admin/global/updateConfig`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 全局配置模块(后台)
   * @name SaveConfig
   * @request POST:/admin/global/saveConfig
   */
  saveConfig = (data: GlobalConfig) =>
    request<RObject, any>({
      url: `/admin/global/saveConfig`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 全局配置模块(后台)
   * @name GetAllGlobal
   * @summary 获取所有的配置
   * @request POST:/admin/global/getAllGlobal
   */
  getAllGlobal = () =>
    request<RObject, any>({
      url: `/admin/global/getAllGlobal`,
      method: 'POST'
    })
  /**
   * No description
   *
   * @tags 商品模块(后台)
   * @name GetShareDetail
   * @summary 获取分享
   * @request GET:/admin/sellingWare/getShareDetail
   */
  getShareDetail = (query: { shareNo: string }) =>
    request<RObject, any>({
      url: `/admin/sellingWare/getShareDetail`,
      method: 'GET',
      params: query
    })
  /**
   * No description
   *
   * @tags 商品模块(后台)
   * @name GetSellingWareCategory
   * @summary 获取商品分类
   * @request GET:/admin/sellingWare/getSellingWareCategory
   */
  getSellingWareCategory = () =>
    request<JsonNode, any>({
      url: `/admin/sellingWare/getSellingWareCategory`,
      method: 'GET'
    })
  /**
   * No description
   *
   * @tags 商品模块(后台)
   * @name GetExpressAllList
   * @summary 获取快递列表
   * @request GET:/admin/sellingWare/getExpressAllList
   */
  getExpressAllList = () =>
    request<JsonNode, any>({
      url: `/admin/sellingWare/getExpressAllList`,
      method: 'GET'
    })
  /**
   * No description
   *
   * @tags 用户模块(后台)
   * @name GetEncrypt
   * @summary 获取邀请码
   * @request GET:/admin/order/getEncrypt
   */
  getEncrypt = () =>
    request<RObject, any>({
      url: `/admin/order/getEncrypt`,
      method: 'GET'
    })
  /**
   * No description
   *
   * @tags 全局配置模块(后台)
   * @name GetMarketConfig
   * @summary 获取分销下拉列表配置(3.售后原因)
   * @request GET:/admin/global/getMarketConfig
   */
  getMarketConfig = (
    query?: {
      /** @format int32 */
      num?: number
    }
  ) =>
    request<RListGlobalConfig, any>({
      url: `/admin/global/getMarketConfig`,
      method: 'GET',
      params: query
    })
  /**
   * No description
   *
   * @tags 全局配置模块(后台)
   * @name GetConfig
   * @summary 获取下拉列表配置(1:类型，2：单位)
   * @request GET:/admin/global/getConfig
   */
  getConfig = (
    query: {
      /** @format int32 */
      num: number
    }
  ) =>
    request<JsonNode, any>({
      url: `/admin/global/getConfig`,
      method: 'GET',
      params: query
    })
  /**
   * No description
   *
   * @tags 全局配置模块(后台)
   * @name GetConfigCate
   * @request GET:/admin/global/getConfigCate
   */
  getConfigCate = () =>
    request<RObject, any>({
      url: `/admin/global/getConfigCate`,
      method: 'GET'
    })
}

export default new AdminAPI()
