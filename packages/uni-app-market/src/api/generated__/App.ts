import type {
  BasePage,
  EventOrder,
  GlobalConfig,
  JsonNode,
  LoginInfo,
  LogisticsCalc,
  LogisticsCalcBach,
  MarketAfterSaleDealExpress,
  MarketAfterSaleDealMore,
  MarketAfterSaleOrder,
  MarketAfterSaleOrderDto,
  MarketManagePicQo,
  MarketSystemOrderMain,
  MarketSystemOrderMainDto,
  MarketSystemOrderQo,
  MarketUserInfo,
  MarketUserRecvAddress,
  ProductSellingWareQo,
  RListMarketUserRecvAddress,
  RMapStringListMarketManagePicVo,
  RMapStringObject,
  RMarketSystemOrderMainVo,
  RMarketUserInfoVo,
  RObject,
  RPageMarketSystemOrderMain
} from './data-contracts'
import request from './http-client'

class AppAPI {
  /**
   * No description
   *
   * @tags 用户信息
   * @name UpdateUserAddress
   * @request POST:/app/user/updateUserAddress
   */
  updateUserAddress = (data: MarketUserRecvAddress) =>
    request<RObject, any>({
      url: `/app/user/updateUserAddress`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 用户信息
   * @name UpdateMarketUser
   * @request POST:/app/user/updateMarketUser
   */
  updateMarketUser = (data: MarketUserInfo) =>
    request<RObject, any>({
      url: `/app/user/updateMarketUser`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 用户信息
   * @name GetUserAddress
   * @request POST:/app/user/getUserAddress
   */
  getUserAddress = (data: MarketUserRecvAddress) =>
    request<RListMarketUserRecvAddress, any>({
      url: `/app/user/getUserAddress`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 用户信息
   * @name DelUserAddress
   * @request POST:/app/user/delUserAddress
   */
  delUserAddress = (data: number[]) =>
    request<RObject, any>({
      url: `/app/user/delUserAddress`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 用户信息
   * @name AddUserAddress
   * @request POST:/app/user/addUserAddress
   */
  addUserAddress = (data: MarketUserRecvAddress) =>
    request<RObject, any>({
      url: `/app/user/addUserAddress`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 登录注册(前台)
   * @name SendSms
   * @request POST:/app/sendSms
   */
  sendSms = (data: LoginInfo) =>
    request<RObject, any>({
      url: `/app/sendSms`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 商品模块
   * @name Upload
   * @summary 上传商品图片
   * @request POST:/app/sellingWare/upload
   */
  upload = (query: { multipartFiles: File[] }) =>
    request<JsonNode, any>({
      url: `/app/sellingWare/upload`,
      method: 'POST',
      params: query
    })
  /**
   * No description
   *
   * @tags 商品模块
   * @name LogisticsCalc
   * @summary 物流资费计算
   * @request POST:/app/sellingWare/logisticsCalc
   */
  logisticsCalc = (data: LogisticsCalc) =>
    request<JsonNode, any>({
      url: `/app/sellingWare/logisticsCalc`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 商品模块
   * @name LogisticsCalcBach
   * @summary 物流资费计算(批量)
   * @request POST:/app/sellingWare/logisticsCalcBach
   */
  logisticsCalcBach = (data: LogisticsCalcBach) =>
    request<JsonNode, any>({
      url: `/app/sellingWare/logisticsCalcBach`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 商品模块
   * @name GetSellingWareList
   * @summary 获取商品列表
   * @request POST:/app/sellingWare/getSellingWareList
   */
  getSellingWareList = (data: ProductSellingWareQo) =>
    request<JsonNode, any>({
      url: `/app/sellingWare/getSellingWareList`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 商品模块
   * @name GetSellingWareDetails
   * @summary 获取商品详情
   * @request POST:/app/sellingWare/getSellingWareDetails
   */
  getSellingWareDetails = (data: BasePage) =>
    request<JsonNode, any>({
      url: `/app/sellingWare/getSellingWareDetails`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 商品模块
   * @name GetPicList
   * @summary 获取系统图片列表
   * @request POST:/app/sellingWare/getPicList
   */
  getPicList = (data: MarketManagePicQo) =>
    request<RMapStringListMarketManagePicVo, any>({
      url: `/app/sellingWare/getPicList`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(前台)
   * @name UpdateOrderAddress
   * @summary 更新订单地址
   * @request POST:/app/order/updateOrderAddress
   */
  updateOrderAddress = (data: MarketSystemOrderMain) =>
    request<RObject, any>({
      url: `/app/order/updateOrderAddress`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(前台)
   * @name UpdateDealExpress
   * @summary 补充退货单
   * @request POST:/app/order/updateDealExpress
   */
  updateDealExpress = (data: MarketAfterSaleDealExpress) =>
    request<RObject, any>({
      url: `/app/order/updateDealExpress`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(前台)
   * @name SaveOrderSettlement
   * @summary 支付订单(二维码)
   * @request POST:/app/order/saveOrderSettlement
   */
  saveOrderSettlement = (data: MarketSystemOrderMain) =>
    request<RObject, any>({
      url: `/app/order/saveOrderSettlement`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(前台)
   * @name SaveOrderSettlementH5
   * @summary 支付订单(H5)
   * @request POST:/app/order/saveOrderSettlementH5
   */
  saveOrderSettlementH5 = (data: MarketSystemOrderMain) =>
    request<RObject, any>({
      url: `/app/order/saveOrderSettlementH5`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(前台)
   * @name SaveMarketSystemOrderMain
   * @summary 创建订单
   * @request POST:/app/order/saveMarketSystemOrderMain
   */
  saveMarketSystemOrderMain = (data: MarketSystemOrderMainDto) =>
    request<RObject, any>({
      url: `/app/order/saveMarketSystemOrderMain`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(前台)
   * @name SaveAfterSaleOrder
   * @summary 创建售后单
   * @request POST:/app/order/saveAfterSaleOrder
   */
  saveAfterSaleOrder = (data: MarketAfterSaleOrderDto) =>
    request<RObject, any>({
      url: `/app/order/saveAfterSaleOrder`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(前台)
   * @name QueryWxPlayOrder
   * @summary 查询微信支付订单状态
   * @request POST:/app/order/queryWxPlayOrder
   */
  queryWxPlayOrder = (data: MarketSystemOrderMain) =>
    request<RObject, any>({
      url: `/app/order/queryWxPlayOrder`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(前台)
   * @name QueryWxPlayOrderByMore
   * @summary 查询微信支付订单状态根据补款单
   * @request POST:/app/order/queryWxPlayOrderByMore
   */
  queryWxPlayOrderByMore = (data: MarketAfterSaleDealMore) =>
    request<RObject, any>({
      url: `/app/order/queryWxPlayOrderByMore`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(前台)
   * @name OwnerProductQuote
   * @summary 单个商品报价
   * @request POST:/app/order/ownerProductQuote
   */
  ownerProductQuote = (data: JsonNode) =>
    request<RObject, any>({
      url: `/app/order/ownerProductQuote`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(前台)
   * @name OrderReceived
   * @summary 用户确认收货
   * @request POST:/app/order/orderReceived
   */
  orderReceived = (data: MarketSystemOrderMain) =>
    request<RObject, any>({
      url: `/app/order/orderReceived`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(前台)
   * @name OrderCancellation
   * @summary 用户取消订单
   * @request POST:/app/order/orderCancellation
   */
  orderCancellation = (data: MarketSystemOrderMain) =>
    request<RObject, any>({
      url: `/app/order/orderCancellation`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(前台)
   * @name GetSaleOrderDetails
   * @summary 获取售后单详情
   * @request POST:/app/order/getSaleOrderDetails
   */
  getSaleOrderDetails = (data: MarketAfterSaleOrder) =>
    request<RObject, any>({
      url: `/app/order/getSaleOrderDetails`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(前台)
   * @name GetOrderOutTime
   * @summary 获取订单超时时间
   * @request POST:/app/order/getOrderOutTime
   */
  getOrderOutTime = (data: EventOrder) =>
    request<RObject, any>({
      url: `/app/order/getOrderOutTime`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(前台)
   * @name GetOrderMainList
   * @summary 订单列表
   * @request POST:/app/order/getOrderMainList
   */
  getOrderMainList = (data: MarketSystemOrderQo) =>
    request<RPageMarketSystemOrderMain, any>({
      url: `/app/order/getOrderMainList`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(前台)
   * @name GetOrderMainDetails
   * @summary 获取订单详情
   * @request POST:/app/order/getOrderMainDetails
   */
  getOrderMainDetails = (data: MarketSystemOrderMain) =>
    request<RMarketSystemOrderMainVo, any>({
      url: `/app/order/getOrderMainDetails`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(前台)
   * @name GetOrderExport
   * @summary Excel导出
   * @request POST:/app/order/getOrderExport
   */
  getOrderExport = (data: MarketSystemOrderQo) =>
    request<void, any>({
      url: `/app/order/getOrderExport`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 登录注册(前台)
   * @name Login
   * @request POST:/app/login
   */
  login = (data: LoginInfo) =>
    request<RObject, any>({
      url: `/app/login`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 全局配置模块
   * @name UpdateConfig
   * @request POST:/app/global/updateConfig
   */
  updateConfig = (data: GlobalConfig) =>
    request<RObject, any>({
      url: `/app/global/updateConfig`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 全局配置模块
   * @name SaveConfig
   * @request POST:/app/global/saveConfig
   */
  saveConfig = (data: GlobalConfig) =>
    request<RObject, any>({
      url: `/app/global/saveConfig`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 用户信息
   * @name GetMarketUser
   * @request GET:/app/user/getMarketUser
   */
  getMarketUser = () =>
    request<RMarketUserInfoVo, any>({
      url: `/app/user/getMarketUser`,
      method: 'GET'
    })
  /**
   * No description
   *
   * @tags 商品模块
   * @name GetShareDetail
   * @summary 获取分享
   * @request GET:/app/sellingWare/getShareDetail
   */
  getShareDetail = (query: { shareNo: string }) =>
    request<RObject, any>({
      url: `/app/sellingWare/getShareDetail`,
      method: 'GET',
      params: query
    })
  /**
   * No description
   *
   * @tags 商品模块
   * @name getQuoteWareSnapshot
   * @summary 获取分享
   * @request GET:/app/sellingWare/getQuoteWareSnapshot
   */
  getQuoteWareSnapshot = (query: { quoteNo: string }) =>
    request<RObject, any>({
      url: `/app/sellingWare/getQuoteWareSnapshot`,
      method: 'GET',
      params: query
    })
  /**
   * No description
   *
   * @tags 商品模块
   * @name GetSellingWareCategory
   * @summary 获取商品分类
   * @request GET:/app/sellingWare/getSellingWareCategory
   */
  getSellingWareCategory = (query: { status: number }) =>
    request<JsonNode, any>({
      url: `/app/sellingWare/getSellingWareCategory`,
      method: 'GET',
      params: query
    })
  /**
   * No description
   *
   * @tags 商品模块
   * @name GetExpressAllList
   * @summary 获取快递列表
   * @request GET:/app/sellingWare/getExpressAllList
   */
  getExpressAllList = () =>
    request<JsonNode, any>({
      url: `/app/sellingWare/getExpressAllList`,
      method: 'GET'
    })
  /**
   * No description
   *
   * @tags 订单模块(前台)
   * @name GetDealMore
   * @summary 获取补款单
   * @request GET:/app/order/getDealMore
   */
  getDealMore = (query: { afterSaleOrderNo: string }) =>
    request<RObject, any>({
      url: `/app/order/getDealMore`,
      method: 'GET',
      params: query
    })
  /**
   * No description
   *
   * @tags 订单模块(前台)
   * @name GetDealExpress
   * @summary 获取退货单
   * @request GET:/app/order/getDealExpress
   */
  getDealExpress = (query: { afterSaleOrderNo: string }) =>
    request<RObject, any>({
      url: `/app/order/getDealExpress`,
      method: 'GET',
      params: query
    })
  /**
   * No description
   *
   * @tags 登录注册(前台)
   * @name Logout
   * @request GET:/app/logout
   */
  logout = () =>
    request<RObject, any>({
      url: `/app/logout`,
      method: 'GET'
    })
  /**
   * No description
   *
   * @tags 全局配置模块
   * @name GetMarketConfig
   * @summary 获取分销下拉列表配置(3.售后原因)
   * @request GET:/app/global/getMarketConfig
   */
  getMarketConfig = (query: {
    /** @format int32 */
    num: number
  }) =>
    request<GlobalConfig[], any>({
      url: `/app/global/getMarketConfig`,
      method: 'GET',
      params: query
    })
  /**
   * No description
   *
   * @tags 全局配置模块
   * @name GetConfig
   * @summary 获取下拉列表配置(1:类型，2：单位)
   * @request GET:/app/global/getConfig
   */
  getConfig = (query: {
    /** @format int32 */
    num: number
  }) =>
    request<JsonNode, any>({
      url: `/app/global/getConfig`,
      method: 'GET',
      params: query
    })
  /**
   * No description
   *
   * @tags 登录注册(前台)
   * @name GetRealFileServer
   * @summary 获取真实文件服务器IP
   * @request GET:/app/getRealFileServer
   */
  getRealFileServer = () =>
    request<RMapStringObject, any>({
      url: `/app/getRealFileServer`,
      method: 'GET'
    })
  /**
   * No description
   *
   * @tags 登录注册(前台)
   * @name GetCode
   * @request GET:/app/captchaImage
   */
  getCode = () =>
    request<RObject, any>({
      url: `/app/captchaImage`,
      method: 'GET'
    })
  /**
   * No description
   *
   * @tags 登录注册(小程序)
   * @name AppLogin
   * @request POST:/app/appLogin
   */
  appLogin = (data: LoginInfo) =>
    request<RObject, any>({
      url: `/app/appLogin`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 支付订单(小程序)
   * @name SaveOrderSettlementAppPay
   * @request POST:/app/saveOrderSettlementAppPay
   */
  saveOrderSettlementAppPay = (data: LoginInfo) =>
    request<RObject, any>({
      url: `/app/order/saveOrderSettlementAppPay`,
      method: 'POST',
      data: data
    })

  /**
   * No description
   *
   * @tags 设置用户openid
   * @name SetUserAppPayOpenId
   * @request GET:/app/setUserAppPayOpenId
   */
  setUserAppPayOpenId = (query: {}) =>
    request<any>({
      url: `/app/order/setUserAppPayOpenId?code=` + query.code,
      method: 'GET',
      query: query
    })
  /**
   * No description
   *
   * @tags 支付宝
   * @name GetCode
   * @request GET:/app/startPay
   */
  saveOrderSettlementAlipay = (data) =>
    request<RObject, any>({
      url: `/app/order/saveOrderSettlementAlipay`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 支付宝(小程序)
   * @name GetCode
   * @request GET:/app/startPay
   */
  saveOrderSettlementWapAlipay = (data) =>
    request<RObject, any>({
      url: `/app/order/saveOrderSettlementWapAlipay`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 微信补款(小程序)
   * @name SaveOrderSettlementAppPayMore
   * @request GET:/app/saveOrderSettlementAppPayMore
   */
  saveOrderSettlementAppPayMore = (data) =>
    request<RObject, any>({
      url: `/app/order/saveOrderSettlementAppPayMore`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(前台)
   * @name SaveOrderPay
   * @summary 支付
   * @request POST:/app/order/saveOrderPay
   */
  saveOrderPay = (data: MarketSystemOrderMain, configs = {}) =>
    request<RObject, any>({
      url: `/app/order/saveOrderPay`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 充值模块(前台)
   * @name GiveIntegral
   * @summary 获取充值积分
   * @request GET:/app/global/giveIntegral
   */
  giveIntegral = (query: {}, configs = {}) =>
    request<JsonNode, any>({
      url: `/app/order/giveIntegral`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 订单模块(前台)
   * @name Page
   * @summary 账户交易记录分页列表
   * @request POST:/app/account/page
   */
  page = (data: MarketSystemOrderQo, configs = {}) =>
    request<RPageMarketSystemOrderMain, any>({
      url: `/app/order/account/page`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(前台)
   * @name Page
   * @summary 账户交易记录分页列表
   * @request POST:/app/account/page
   */
  warehouse = (data: MarketSystemOrderQo, configs = {}) =>
    request<RPageMarketSystemOrderMain, any>({
      url: `/app/order/warehouse`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(前台)
   * @name IntegralPage
   * @summary 账户交易记录分页列表
   * @request POST:/app/integral/page
   */
  integralPage = (data: MarketSystemOrderQo, configs = {}) =>
    request<RPageMarketSystemOrderMain, any>({
      url: `/app/order/integral/page`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 充值模块(前台)
   * @name QueryWxPayRecharge
   * @summary 获取充值积分
   * @request GET:/app/global/queryWxPayRecharge
   */
  queryWxPayRecharge = (query: {}, configs = {}) =>
    request<JsonNode, any>({
      url: `/app/order/queryWxPayRecharge`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 订单模块(前台)
   * @name Consume
   * @summary 可抵扣金额
   * @request POST:/app/integral/consume
   */
  consume = (data: MarketSystemOrderQo, configs = {}) =>
    request<RPageMarketSystemOrderMain, any>({
      url: `/app/order/integral/consume`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(前台)
   * @name Range
   * @summary 可抵扣金额
   * @request POST:/app/integral/range
   */
  range = (data: MarketSystemOrderQo, configs = {}) =>
    request<RPageMarketSystemOrderMain, any>({
      url: `/app/order/integral/range`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(前台)
   * @name Recharge
   * @summary 账户充值
   * @request POST:/app/order/recharge
   */
  recharge = (data: MarketSystemOrderMain, configs = {}) =>
    request<RMarketSystemOrderMainVo, any>({
      url: `/app/order/recharge`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 充值模块(前台)
   * @name GetDistributorList
   * @summary 获取分销商列表
   * @request GET:/app/distributor
   */
  getDistributorList = (query: {}, configs = {}) =>
    request<JsonNode, any>({
      url: `/app/distributor`,
      method: 'GET',
      ...configs,
      params: query
    })

  /**
   * No description
   *
   * @tags 充值模块(前台)
   * @name GetDistributorList
   * @summary 获取分销商列表
   * @request GET:/app/distributor
   */
  test = (query: {}, configs = {}) =>
    request<JsonNode, any>({
      url: `/app/test`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags common-controller
   * @name GetAddressUsingGet
   * @summary 地址识别
   * @request GET:/request/getAddress
   * @secure
   */
  getAddressUsingGet = (
    query: {
      /** address */
      address: string
      /** province */
      province?: string
      /** city */
      city?: string
      /** district */
      district?: string
    },
    configs = {}
  ) =>
    request<Record<string, any>, void>({
      url: `/app/user/getAddress`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 订单模块(前台)
   * @name checkAccountPay
   * @summary 账户充值
   * @request POST:/app/order/checkAccountPay
   */
  checkAccountPay = (data: MarketSystemOrderMain, configs = {}) =>
    request<RMarketSystemOrderMainVo, any>({
      url: `/app/order/checkAccountPay`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(前台)
   * @name setPayPassword
   * @summary 账户充值
   * @request POST:/app/order/setPayPassword
   */
  setPayPassword = (data: MarketSystemOrderMain, configs = {}) =>
    request<RMarketSystemOrderMainVo, any>({
      url: `/app/user/setPayPassword`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 登录注册(前台)
   * @name sendPasswordSms
   * @request POST:/app/sendPasswordSms
   */
  sendPasswordSms = (data: LoginInfo, configs = {}) =>
    request<RObject, any>({
      url: `/app/sendPasswordSms`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 登录注册(前台)
   * @name sendPasswordSms
   * @request POST:/app/sendPasswordSms
   */
  validateSmsCode = (data: LoginInfo, configs = {}) =>
    request<RObject, any>({
      url: `/app/user/validateSmsCode`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 充值模块(前台)
   * @name GetMemberAmount
   * @summary 获取分销商列表
   * @request GET:/app/order/getMemberAmount
   */
  getMemberAmount = (
    query: {
      orderAmount: number
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/app/order/getMemberAmount`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new AppAPI()
