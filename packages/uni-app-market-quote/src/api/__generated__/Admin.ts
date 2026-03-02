import type {
  BasePage,
  GlobalConfig,
  IntegralTransactionDTO,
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
  MarketVisibleWaresQo,
  MarketVisibleWaresVo,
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
  upload = (
    query: {
      multipartFiles: File[]
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/admin/sellingWare/upload`,
      method: 'POST',
      ...configs,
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
  logisticsCalc = (data: LogisticsCalc, configs = {}) =>
    request<JsonNode, any>({
      url: `/admin/sellingWare/logisticsCalc`,
      method: 'POST',
      ...configs,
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
  getSellingWareList = (data: ProductSellingWareQo, configs = {}) =>
    request<JsonNode, any>({
      url: `/admin/sellingWare/getSellingWareList`,
      method: 'POST',
      ...configs,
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
  getSellingWareDetails = (data: BasePage, configs = {}) =>
    request<JsonNode, any>({
      url: `/admin/sellingWare/getSellingWareDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 商品模块(后台)
   * @name GetAllSellingWare
   * @summary 获取商品列表(不分页)
   * @request POST:/admin/sellingWare/getAllSellingWare
   */
  getAllSellingWare = (data: ProductSellingWareQo, configs = {}) =>
    request<JsonNode, any>({
      url: `/admin/sellingWare/getAllSellingWare`,
      method: 'POST',
      ...configs,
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
  wxRefund = (data: MarketAfterSaleDealRefund, configs = {}) =>
    request<RObject, any>({
      url: `/admin/order/wxRefund`,
      method: 'POST',
      ...configs,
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
  updateUserVisibleWares = (data: MarketVisibleWaresVo, configs = {}) =>
    request<RObject, any>({
      url: `/admin/order/updateUserVisibleWares`,
      method: 'POST',
      ...configs,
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
  updateUserInfo = (data: MarketUserInfo, configs = {}) =>
    request<RObject, any>({
      url: `/admin/order/updateUserInfo`,
      method: 'POST',
      ...configs,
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
  updatePayAmount = (data: MarketSystemOrderMain, configs = {}) =>
    request<RObject, any>({
      url: `/admin/order/updatePayAmount`,
      method: 'POST',
      ...configs,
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
  updateOrderFile = (data: MarketSystemOrderWare, configs = {}) =>
    request<RObject, any>({
      url: `/admin/order/updateOrderFile`,
      method: 'POST',
      ...configs,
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
  updateOrderAddress = (data: MarketSystemOrderMain, configs = {}) =>
    request<RObject, any>({
      url: `/admin/order/updateOrderAddress`,
      method: 'POST',
      ...configs,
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
  updateDealRecord = (data: MarketAfterSaleDealRecord, configs = {}) =>
    request<RObject, any>({
      url: `/admin/order/updateDealRecord`,
      method: 'POST',
      ...configs,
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
  submitShipment = (data: MarketLogisticsOrder, configs = {}) =>
    request<RObject, any>({
      url: `/admin/order/submitShipment`,
      method: 'POST',
      ...configs,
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
  submitProduction = (data: MarketLogisticsOrder, configs = {}) =>
    request<RObject, any>({
      url: `/admin/order/submitProduction`,
      method: 'POST',
      ...configs,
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
  selectUserByRoleKey = (data: BasePage, configs = {}) =>
    request<JsonNode, any>({
      url: `/admin/order/selectUserByRoleKey`,
      method: 'POST',
      ...configs,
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
  saveDealRecord = (data: MarketAfterSaleDealRecordVo, configs = {}) =>
    request<RObject, any>({
      url: `/admin/order/saveDealRecord`,
      method: 'POST',
      ...configs,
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
  saveAfterSaleOrder = (data: MarketAfterSaleOrderDto, configs = {}) =>
    request<RObject, any>({
      url: `/admin/order/saveAfterSaleOrder`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(后台)
   * @name WithdrawIntegral
   * @summary 积分提现
   * @request POST:/admin/order/integral/withdraw
   */
  withdrawIntegral = (data: IntegralTransactionDTO, configs = {}) =>
    request<RObject, any>({
      url: `/admin/order/integral/withdraw`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(后台)
   * @name IntegralPage
   * @summary 积分记录分页列表
   * @request POST:/admin/order/integral/page
   */
  integralPage = (data: BasePage, configs = {}) =>
    request<RObject, any>({
      url: `/admin/order/integral/page`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(后台)
   * @name IntegralExport
   * @summary 积分交易记录导出
   * @request POST:/admin/order/integral/export
   */
  integralExport = (data: BasePage, configs = {}) =>
    request<RObject, any>({
      url: `/admin/order/integral/export`,
      method: 'POST',
      ...configs,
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
  getVisibleWaresDetails = (data: BasePage, configs = {}) =>
    request<RObject, any>({
      url: `/admin/order/getVisibleWaresDetails`,
      method: 'POST',
      ...configs,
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
  getUserVisibleWares = (data: MarketVisibleWaresQo, configs = {}) =>
    request<RObject, any>({
      url: `/admin/order/getUserVisibleWares`,
      method: 'POST',
      ...configs,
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
  getUserList = (data: MarketUserInfoQo, configs = {}) =>
    request<RObject, any>({
      url: `/admin/order/getUserList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 用户模块(后台)
   * @name GetUserById
   * @request POST:/admin/order/getUserById
   */
  getUserById = (data: BasePage, configs = {}) =>
    request<RJsonNode, any>({
      url: `/admin/order/getUserById`,
      method: 'POST',
      ...configs,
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
  getSaleOrderList = (data: MarketAfterSaleOrderQo, configs = {}) =>
    request<RObject, any>({
      url: `/admin/order/getSaleOrderList`,
      method: 'POST',
      ...configs,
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
  getSaleOrderExport = (data: MarketAfterSaleOrderQo, configs = {}) =>
    request<void, any>({
      url: `/admin/order/getSaleOrderExport`,
      method: 'POST',
      ...configs,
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
  getSaleOrderDetails = (data: MarketAfterSaleOrder, configs = {}) =>
    request<RObject, any>({
      url: `/admin/order/getSaleOrderDetails`,
      method: 'POST',
      ...configs,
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
  getQuoteDetail = (data: MarketOrderSnapQuote, configs = {}) =>
    request<RObject, any>({
      url: `/admin/order/getQuoteDetail`,
      method: 'POST',
      ...configs,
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
  getQuoteDetailList = (data: MarketOrderQuoteQo, configs = {}) =>
    request<RObject, any>({
      url: `/admin/order/getQuoteDetailList`,
      method: 'POST',
      ...configs,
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
  getOrderMainAllList = (data: MarketSystemOrderQo, configs = {}) =>
    request<RPageMarketSystemOrderMain, any>({
      url: `/admin/order/getOrderMainList`,
      method: 'POST',
      ...configs,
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
  getOrderMainDetails = (data: MarketSystemOrderMain, configs = {}) =>
    request<RMarketSystemOrderMainVo, any>({
      url: `/admin/order/getOrderMainDetails`,
      method: 'POST',
      ...configs,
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
  getOrderExport = (data: MarketSystemOrderQo, configs = {}) =>
    request<void, any>({
      url: `/admin/order/getOrderExport`,
      method: 'POST',
      ...configs,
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
  getMarketCount = (configs = {}) =>
    request<RMarketCount, any>({
      url: `/admin/order/getMarketCount`,
      method: 'POST',
      ...configs
    })
  /**
   * No description
   *
   * @tags 订单模块(后台)
   * @name GetLogisticsOrderList
   * @summary 获取物流单号列表
   * @request POST:/admin/order/getLogisticsOrderList
   */
  getLogisticsOrderList = (data: MarketLogisticsOrderQo, configs = {}) =>
    request<RPageMarketLogisticsOrderVo, any>({
      url: `/admin/order/getLogisticsOrderList`,
      method: 'POST',
      ...configs,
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
  getLogisticsOrderByNo = (data: MarketSystemOrderMain, configs = {}) =>
    request<RMarketLogisticsOrder, any>({
      url: `/admin/order/getLogisticsOrderByNo`,
      method: 'POST',
      ...configs,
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
  getDealTemplate = (data: MarketAfterSaleDealRecordVo, configs = {}) =>
    request<RObject, any>({
      url: `/admin/order/getDealTemplate`,
      method: 'POST',
      ...configs,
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
  getAddressList = (data: BasePage, configs = {}) =>
    request<JsonNode, any>({
      url: `/admin/order/getAddressList`,
      method: 'POST',
      ...configs,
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
  checkWarehouse = (data: MarketAfterSaleOrder, configs = {}) =>
    request<RObject, any>({
      url: `/admin/order/checkWarehouse`,
      method: 'POST',
      ...configs,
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
  addUserVisibleWares = (data: MarketVisibleWaresVo, configs = {}) =>
    request<RObject, any>({
      url: `/admin/order/addUserVisibleWares`,
      method: 'POST',
      ...configs,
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
  addLogisticsSub = (data: MarketLogisticsSubOrder, configs = {}) =>
    request<RObject, any>({
      url: `/admin/order/addLogisticsSub`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(后台)
   * @name AccountPage
   * @summary 账户交易记录分页列表
   * @request POST:/admin/order/account/page
   */
  accountPage = (data: BasePage, configs = {}) =>
    request<RObject, any>({
      url: `/admin/order/account/page`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(后台)
   * @name AccountExport
   * @summary 账户交易记录导出
   * @request POST:/admin/order/account/export
   */
  accountExport = (data: BasePage, configs = {}) =>
    request<RObject, any>({
      url: `/admin/order/account/export`,
      method: 'POST',
      ...configs,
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
  updatePic = (data: MarketManagePicVo, configs = {}) =>
    request<RObject, any>({
      url: `/admin/manage/updatePic`,
      method: 'POST',
      ...configs,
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
  getPicList = (data: MarketManagePicQo, configs = {}) =>
    request<RPageMarketManagePicVo, any>({
      url: `/admin/manage/getPicList`,
      method: 'POST',
      ...configs,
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
  getPicDetails = (data: MarketManagePic, configs = {}) =>
    request<RObject, any>({
      url: `/admin/manage/getPicDetails`,
      method: 'POST',
      ...configs,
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
  deletePic = (data: string[], configs = {}) =>
    request<RObject, any>({
      url: `/admin/manage/deletePic`,
      method: 'POST',
      ...configs,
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
  addPic = (data: MarketManagePicVo, configs = {}) =>
    request<RObject, any>({
      url: `/admin/manage/addPic`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 全局配置模块(后台)
   * @name UpdateConfig
   * @request POST:/admin/global/updateConfig
   */
  updateConfig = (data: GlobalConfig, configs = {}) =>
    request<RObject, any>({
      url: `/admin/global/updateConfig`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 全局配置模块(后台)
   * @name SaveConfig
   * @request POST:/admin/global/saveConfig
   */
  saveConfig = (data: GlobalConfig, configs = {}) =>
    request<RObject, any>({
      url: `/admin/global/saveConfig`,
      method: 'POST',
      ...configs,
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
  getAllGlobal = (configs = {}) =>
    request<RObject, any>({
      url: `/admin/global/getAllGlobal`,
      method: 'POST',
      ...configs
    })
  /**
   * No description
   *
   * @tags 商品模块(后台)
   * @name GetShareDetail
   * @summary 获取分享
   * @request GET:/admin/sellingWare/getShareDetail
   */
  getShareDetail = (
    query: {
      shareNo: string
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/admin/sellingWare/getShareDetail`,
      method: 'GET',
      ...configs,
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
  getSellingWareCategory = (configs = {}) =>
    request<JsonNode, any>({
      url: `/admin/sellingWare/getSellingWareCategory`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 商品模块(后台)
   * @name GetExpressAllList
   * @summary 获取快递列表
   * @request GET:/admin/sellingWare/getExpressAllList
   */
  getExpressAllList = (configs = {}) =>
    request<JsonNode, any>({
      url: `/admin/sellingWare/getExpressAllList`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 商品模块(后台)
   * @name GetChildCategory
   * @summary 获取商品分类及子分类
   * @request GET:/admin/sellingWare/getChildCategory
   */
  getChildCategory = (
    query: {
      conditions: string
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/admin/sellingWare/getChildCategory`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 用户模块(后台)
   * @name GetEncrypt
   * @summary 获取邀请码
   * @request GET:/admin/order/getEncrypt
   */
  getEncrypt = (configs = {}) =>
    request<RObject, any>({
      url: `/admin/order/getEncrypt`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 订单模块(后台)
   * @name ComputeWithdraw
   * @summary 计算积分提现金额
   * @request GET:/admin/order/computeWithdraw
   */
  computeWithdraw = (
    query: {
      /** @format int32 */
      num: number
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/admin/order/computeWithdraw`,
      method: 'GET',
      ...configs,
      params: query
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
    },
    configs = {}
  ) =>
    request<RListGlobalConfig, any>({
      url: `/admin/global/getMarketConfig`,
      method: 'GET',
      ...configs,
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
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/admin/global/getConfig`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 全局配置模块(后台)
   * @name GetConfigCate
   * @request GET:/admin/global/getConfigCate
   */
  getConfigCate = (configs = {}) =>
    request<RObject, any>({
      url: `/admin/global/getConfigCate`,
      method: 'GET',
      ...configs
    })
}

export default new AdminAPI()
