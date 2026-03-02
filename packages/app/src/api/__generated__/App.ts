import type {
  AjaxResult,
  AmountPageDTO,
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
  MarketSystemOrderSettlement,
  MarketUserInfo,
  MarketUserRecvAddress,
  MarketWareFileDTO,
  OrderSettlementDTO,
  PayPasswordDTO,
  ProductSellingWareQo,
  RListMarketUserRecvAddress,
  RMapStringListMarketManagePicVo,
  RMapStringObject,
  RMarketOrderMemberVO,
  RMarketSystemOrderMainVo,
  RMarketUserInfoVo,
  RObject,
  RPageMarketSystemOrderMain,
  RechargeDTO,
  SuggestPageQo,
  SuggestRecordDTO
} from './data-contracts'
import request from './http-client'

class AppAPI {
  /**
   * No description
   *
   * @tags 用户信息
   * @name ValidateSmsCode
   * @summary 验证短信验证码
   * @request POST:/app/user/validateSmsCode
   */
  validateSmsCode = (data: PayPasswordDTO, configs = {}) =>
    request<RObject, any>({
      url: `/app/user/validateSmsCode`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 用户信息
   * @name UpdateUserAddress
   * @request POST:/app/user/updateUserAddress
   */
  updateUserAddress = (data: MarketUserRecvAddress, configs = {}) =>
    request<RObject, any>({
      url: `/app/user/updateUserAddress`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 用户信息
   * @name UpdateMarketUser
   * @request POST:/app/user/updateMarketUser
   */
  updateMarketUser = (data: MarketUserInfo, configs = {}) =>
    request<RObject, any>({
      url: `/app/user/updateMarketUser`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 用户信息
   * @name SetPayPassword
   * @summary 设置或修改支付密码
   * @request POST:/app/user/setPayPassword
   */
  setPayPassword = (data: PayPasswordDTO, configs = {}) =>
    request<RObject, any>({
      url: `/app/user/setPayPassword`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 用户信息
   * @name GetUserAddress
   * @request POST:/app/user/getUserAddress
   */
  getUserAddress = (data: MarketUserRecvAddress, configs = {}) =>
    request<RListMarketUserRecvAddress, any>({
      url: `/app/user/getUserAddress`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 用户信息
   * @name DelUserAddress
   * @request POST:/app/user/delUserAddress
   */
  delUserAddress = (data: number[], configs = {}) =>
    request<RObject, any>({
      url: `/app/user/delUserAddress`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 用户信息
   * @name AddUserAddress
   * @request POST:/app/user/addUserAddress
   */
  addUserAddress = (data: MarketUserRecvAddress, configs = {}) =>
    request<RObject, any>({
      url: `/app/user/addUserAddress`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 建议记录管理(前台)
   * @name UpdateSuggestRecord
   * @summary 更新建议记录
   * @request POST:/app/suggest
   */
  updateSuggestRecord = (data: SuggestRecordDTO, configs = {}) =>
    request<RObject, any>({
      url: `/app/suggest`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 建议记录管理(前台)
   * @name CreateSuggestRecord
   * @summary 创建建议记录
   * @request POST:/app/suggest/save
   */
  createSuggestRecord = (data: SuggestRecordDTO, configs = {}) =>
    request<RObject, any>({
      url: `/app/suggest/save`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * @description 分页查询建议记录列表
   *
   * @tags 建议记录管理(前台)
   * @name GetSuggestRecordsByPage
   * @summary 分页查询建议记录
   * @request POST:/app/suggest/page
   */
  getSuggestRecordsByPage = (data: SuggestPageQo, configs = {}) =>
    request<RObject, any>({
      url: `/app/suggest/page`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * @description 根据ID删除建议记录及其关联的附件
   *
   * @tags 建议记录管理(前台)
   * @name DeleteSuggestRecord
   * @summary 删除建议记录
   * @request POST:/app/suggest/delete
   */
  deleteSuggestRecord = (data: number[], configs = {}) =>
    request<RObject, any>({
      url: `/app/suggest/delete`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 登录注册(前台)
   * @name SendSms
   * @request POST:/app/sendSms
   */
  sendSms = (data: LoginInfo, configs = {}) =>
    request<RObject, any>({
      url: `/app/sendSms`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 登录注册(前台)
   * @name SendPasswordSms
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
   * @tags 商品模块
   * @name Upload
   * @summary 上传商品图片
   * @request POST:/app/sellingWare/upload
   */
  upload = (
    query: {
      multipartFiles: File[]
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/app/sellingWare/upload`,
      method: 'POST',
      ...configs,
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
  logisticsCalc = (data: LogisticsCalc, configs = {}) =>
    request<JsonNode, any>({
      url: `/app/sellingWare/logisticsCalc`,
      method: 'POST',
      ...configs,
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
  logisticsCalcBach = (data: LogisticsCalcBach, configs = {}) =>
    request<JsonNode, any>({
      url: `/app/sellingWare/logisticsCalcBach`,
      method: 'POST',
      ...configs,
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
  getSellingWareList = (data: ProductSellingWareQo, configs = {}) =>
    request<JsonNode, any>({
      url: `/app/sellingWare/getSellingWareList`,
      method: 'POST',
      ...configs,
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
  getSellingWareDetails = (data: BasePage, configs = {}) =>
    request<RObject, any>({
      url: `/app/sellingWare/getSellingWareDetails`,
      method: 'POST',
      ...configs,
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
  getPicList = (data: MarketManagePicQo, configs = {}) =>
    request<RMapStringListMarketManagePicVo, any>({
      url: `/app/sellingWare/getPicList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(前台)
   * @name GetWarehouseList
   * @summary 获取仓库列表
   * @request POST:/app/order/warehouse
   */
  getWarehouseList = (data: BasePage, configs = {}) =>
    request<RObject, any>({
      url: `/app/order/warehouse`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(前台)
   * @name UpdateFile
   * @summary 修改订单商品文件
   * @request POST:/app/order/updateOrderFile
   */
  updateFile = (data: MarketWareFileDTO, configs = {}) =>
    request<RObject, any>({
      url: `/app/order/updateOrderFile`,
      method: 'POST',
      ...configs,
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
  updateOrderAddress = (data: MarketSystemOrderMain, configs = {}) =>
    request<RObject, any>({
      url: `/app/order/updateOrderAddress`,
      method: 'POST',
      ...configs,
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
  updateDealExpress = (data: MarketAfterSaleDealExpress, configs = {}) =>
    request<RObject, any>({
      url: `/app/order/updateDealExpress`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(前台)
   * @name SaveOrderSettlementAccount
   * @summary 支付订单
   * @request POST:/app/order/saveOrderPay
   */
  saveOrderSettlementAccount = (data: OrderSettlementDTO, configs = {}) =>
    request<RObject, any>({
      url: `/app/order/saveOrderPay`,
      method: 'POST',
      ...configs,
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
  saveMarketSystemOrderMain = (data: MarketSystemOrderMainDto, configs = {}) =>
    request<RObject, any>({
      url: `/app/order/saveMarketSystemOrderMain`,
      method: 'POST',
      ...configs,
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
  saveAfterSaleOrder = (data: MarketAfterSaleOrderDto, configs = {}) =>
    request<RObject, any>({
      url: `/app/order/saveAfterSaleOrder`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(前台)
   * @name AccountRecharge
   * @summary 账户充值
   * @request POST:/app/order/recharge
   */
  accountRecharge = (data: RechargeDTO, configs = {}) =>
    request<RObject, any>({
      url: `/app/order/recharge`,
      method: 'POST',
      ...configs,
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
  queryWxPlayOrder = (data: MarketSystemOrderMain, configs = {}) =>
    request<RObject, any>({
      url: `/app/order/queryWxPlayOrder`,
      method: 'POST',
      ...configs,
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
  queryWxPlayOrderByMore = (data: MarketAfterSaleDealMore, configs = {}) =>
    request<RObject, any>({
      url: `/app/order/queryWxPlayOrderByMore`,
      method: 'POST',
      ...configs,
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
  ownerProductQuote = (data: Record<string, string>, configs = {}) =>
    request<RObject, any>({
      url: `/app/order/ownerProductQuote`,
      method: 'POST',
      ...configs,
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
  orderReceived = (data: MarketSystemOrderMain, configs = {}) =>
    request<RObject, any>({
      url: `/app/order/orderReceived`,
      method: 'POST',
      ...configs,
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
  orderCancellation = (data: MarketSystemOrderMain, configs = {}) =>
    request<RObject, any>({
      url: `/app/order/orderCancellation`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(前台)
   * @name IntegralRange
   * @summary 获取可使用积分范围
   * @request POST:/app/order/integral/range
   */
  integralRange = (data: MarketSystemOrderSettlement, configs = {}) =>
    request<RObject, any>({
      url: `/app/order/integral/range`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(前台)
   * @name IntegralPage
   * @summary 积分记录分页列表
   * @request POST:/app/order/integral/page
   */
  integralPage = (data: BasePage, configs = {}) =>
    request<RObject, any>({
      url: `/app/order/integral/page`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(前台)
   * @name IntegralExport
   * @summary 积分交易记录导出
   * @request POST:/app/order/integral/export
   */
  integralExport = (data: BasePage, configs = {}) =>
    request<void, any>({
      url: `/app/order/integral/export`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(前台)
   * @name IntegralConsume
   * @summary 获取积分抵扣金额
   * @request POST:/app/order/integral/consume
   */
  integralConsume = (data: MarketSystemOrderSettlement, configs = {}) =>
    request<RObject, any>({
      url: `/app/order/integral/consume`,
      method: 'POST',
      ...configs,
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
  getSaleOrderDetails = (data: MarketAfterSaleOrder, configs = {}) =>
    request<RObject, any>({
      url: `/app/order/getSaleOrderDetails`,
      method: 'POST',
      ...configs,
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
  getOrderOutTime = (data: EventOrder, configs = {}) =>
    request<RObject, any>({
      url: `/app/order/getOrderOutTime`,
      method: 'POST',
      ...configs,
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
  getOrderMainList = (data: MarketSystemOrderQo, configs = {}) =>
    request<RPageMarketSystemOrderMain, any>({
      url: `/app/order/getOrderMainList`,
      method: 'POST',
      ...configs,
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
  getOrderMainDetails = (data: MarketSystemOrderMain, configs = {}) =>
    request<RMarketSystemOrderMainVo, any>({
      url: `/app/order/getOrderMainDetails`,
      method: 'POST',
      ...configs,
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
  getOrderExport = (data: MarketSystemOrderQo, configs = {}) =>
    request<void, any>({
      url: `/app/order/getOrderExport`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(前台)
   * @name CheckAccountPay
   * @summary 账户支付密码校验
   * @request POST:/app/order/checkAccountPay
   */
  checkAccountPay = (data: MarketUserInfo, configs = {}) =>
    request<RObject, any>({
      url: `/app/order/checkAccountPay`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(前台)
   * @name AccountPage
   * @summary 账户交易记录分页列表
   * @request POST:/app/order/account/page
   */
  accountPage = (data: AmountPageDTO, configs = {}) =>
    request<RObject, any>({
      url: `/app/order/account/page`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块(前台)
   * @name AccountExport
   * @summary 账户交易记录导出
   * @request POST:/app/order/account/export
   */
  accountExport = (data: AmountPageDTO, configs = {}) =>
    request<void, any>({
      url: `/app/order/account/export`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 登录注册(前台)
   * @name Login
   * @request POST:/app/login
   */
  login = (data: LoginInfo, configs = {}) =>
    request<RObject, any>({
      url: `/app/login`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 全局配置模块
   * @name UpdateConfig
   * @request POST:/app/global/updateConfig
   */
  updateConfig = (data: GlobalConfig, configs = {}) =>
    request<RObject, any>({
      url: `/app/global/updateConfig`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 全局配置模块
   * @name SaveConfig
   * @request POST:/app/global/saveConfig
   */
  saveConfig = (data: GlobalConfig, configs = {}) =>
    request<RObject, any>({
      url: `/app/global/saveConfig`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 设计模块
   * @name Remove
   * @summary 删除文件
   * @request POST:/app/design/remove
   */
  remove = (
    query: {
      allParams: Record<string, any>
    },
    data: {
      /** @format binary */
      file: File
    },
    configs = {}
  ) =>
    request<string[], any>({
      url: `/app/design/remove`,
      method: 'POST',
      ...configs,
      params: query,
      data: data
    })
  /**
   * No description
   *
   * @tags 商城获取公司信息
   * @name GetNewsList
   * @summary 分页获取公司新闻
   * @request POST:/app/company/news/page
   */
  getNewsList = (data: BasePage, configs = {}) =>
    request<RObject, any>({
      url: `/app/company/news/page`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 商城获取公司信息
   * @name GetAddrList
   * @summary 获取地址列表
   * @request POST:/app/company/addr/list
   */
  getAddrList = (configs = {}) =>
    request<RObject, any>({
      url: `/app/company/addr/list`,
      method: 'POST',
      ...configs
    })
  /**
   * No description
   *
   * @tags 登录注册(前台)
   * @name AppLogin
   * @summary 小程序登录
   * @request POST:/app/appLogin
   */
  appLogin = (data: LoginInfo, configs = {}) =>
    request<RObject, any>({
      url: `/app/appLogin`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 登录注册(前台)
   * @name GetWxToken
   * @request GET:/app/wxToken
   */
  getWxToken = (configs = {}) =>
    request<string, any>({
      url: `/app/wxToken`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 用户信息
   * @name GetMarketUser
   * @request GET:/app/user/getMarketUser
   */
  getMarketUser = (configs = {}) =>
    request<RMarketUserInfoVo, any>({
      url: `/app/user/getMarketUser`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 用户信息
   * @name GetAddress
   * @request GET:/app/user/getAddress
   */
  getAddress = (
    query: {
      address: string
      province?: string
      city?: string
      district?: string
    },
    configs = {}
  ) =>
    request<AjaxResult, any>({
      url: `/app/user/getAddress`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 商品模块
   * @name GetShareDetail
   * @summary 获取分享
   * @request GET:/app/sellingWare/getShareDetail
   */
  getShareDetail = (
    query: {
      shareNo: string
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/app/sellingWare/getShareDetail`,
      method: 'GET',
      ...configs,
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
  getSellingWareCategory = (
    query: {
      /** @format int32 */
      status: number
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/app/sellingWare/getSellingWareCategory`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 商品模块
   * @name GetSellingWareDetailsByQuote
   * @summary 小程序回显报价单商品详情
   * @request GET:/app/sellingWare/getQuoteWareSnapshot
   */
  getSellingWareDetailsByQuote = (
    query: {
      quoteNo: string
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/app/sellingWare/getQuoteWareSnapshot`,
      method: 'GET',
      ...configs,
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
  getExpressAllList = (configs = {}) =>
    request<JsonNode, any>({
      url: `/app/sellingWare/getExpressAllList`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 订单模块(前台)
   * @name SetUserAppPayOpenId
   * @summary 设置用户openid
   * @request GET:/app/order/setUserAppPayOpenId
   */
  setUserAppPayOpenId = (
    query: {
      code: string
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/app/order/setUserAppPayOpenId`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 订单模块(前台)
   * @name QueryWxPayRecharge
   * @summary 查询微信支付充值单状态
   * @request GET:/app/order/queryWxPayRecharge
   */
  queryWxPayRecharge = (
    query: {
      code: string
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/app/order/queryWxPayRecharge`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 订单模块(前台)
   * @name UpdateConsume
   * @summary 获取充值积分
   * @request GET:/app/order/giveIntegral
   */
  updateConsume = (
    query: {
      /** @format int32 */
      amount: number
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/app/order/giveIntegral`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 订单模块(前台)
   * @name GetPayChannelList
   * @summary 获取支付渠道
   * @request GET:/app/order/getPayChannelList
   */
  getPayChannelList = (configs = {}) =>
    request<RObject, any>({
      url: `/app/order/getPayChannelList`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 订单模块(前台)
   * @name GetMemberAmount
   * @summary 获取订单会员金额
   * @request GET:/app/order/getMemberAmount
   */
  getMemberAmount = (
    query: {
      /** @format int64 */
      orderAmount: number
    },
    configs = {}
  ) =>
    request<RMarketOrderMemberVO, any>({
      url: `/app/order/getMemberAmount`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 订单模块(前台)
   * @name GetDealMore
   * @summary 获取补款单
   * @request GET:/app/order/getDealMore
   */
  getDealMore = (
    query: {
      afterSaleOrderNo: string
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/app/order/getDealMore`,
      method: 'GET',
      ...configs,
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
  getDealExpress = (
    query: {
      afterSaleOrderNo: string
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/app/order/getDealExpress`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 登录注册(前台)
   * @name Logout
   * @request GET:/app/logout
   */
  logout = (configs = {}) =>
    request<RObject, any>({
      url: `/app/logout`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 全局配置模块
   * @name GetMarketConfig
   * @summary 获取分销下拉列表配置(3.售后原因)
   * @request GET:/app/global/getMarketConfig
   */
  getMarketConfig = (
    query: {
      /** @format int32 */
      num: number
    },
    configs = {}
  ) =>
    request<GlobalConfig[], any>({
      url: `/app/global/getMarketConfig`,
      method: 'GET',
      ...configs,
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
  getConfig = (
    query: {
      /** @format int32 */
      num: number
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/app/global/getConfig`,
      method: 'GET',
      ...configs,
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
  getRealFileServer = (configs = {}) =>
    request<RMapStringObject, any>({
      url: `/app/getRealFileServer`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 登录注册(前台)
   * @name GetDistributorList
   * @request GET:/app/distributor
   */
  getDistributorList = (configs = {}) =>
    request<RObject, any>({
      url: `/app/distributor`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 商城获取公司信息
   * @name GetNewsDetail
   * @summary 获取新闻详情
   * @request GET:/app/company/news/{id}
   */
  getNewsDetail = (id, configs = {}) =>
    request<RObject, any>({
      url: `/app/company/news/${id}`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 商城获取品类
   * @name GetCategoryList
   * @request GET:/app/category/{categoryType}/list
   */
  getCategoryList = (
    categoryType,
    query?: {
      conditions?: string
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/app/category/${categoryType}/list`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 登录注册(前台)
   * @name GetCode
   * @request GET:/app/captchaImage
   */
  getCode = (configs = {}) =>
    request<RObject, any>({
      url: `/app/captchaImage`,
      method: 'GET',
      ...configs
    })
}

export default new AppAPI()
