import type {
  AjaxResult,
  FormulaTestVO,
  FreightDTO,
  JsonNode,
  MateCraftDetailDTO,
  PricePage,
  PriceQuoteTypesetVO,
  Product,
  QuoteCacheDTO,
  QuoteDetailsDTO,
  QuoteDiffDTO,
  QuoteExcelDTO,
  QuoteResultExportDTO,
  UserCacheDTO,
  WidgetCombInfoDTO
} from './data-contracts'
import request from './http-client'

class QuoteAPI {
  /**
   * No description
   *
   * @tags 报价接口
   * @name GetListByQuoteNo
   * @summary 获取报价单大版列表
   * @request POST:/quote/typeset
   */
  getListByQuoteNo = (
    query: {
      quoteOrderNo: string
    },
    configs = {}
  ) =>
    request<PriceQuoteTypesetVO, AjaxResult>({
      url: `/quote/typeset`,
      method: 'POST',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 报价接口
   * @name TransSdFormat
   * @summary 盛大报价结果转换点三格式
   * @request POST:/quote/transSdFormat
   */
  transSdFormat = (data: Record<string, string>, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/quote/transSdFormat`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 报价接口
   * @name SystemProductQuotes
   * @summary 商品系统数量报价
   * @request POST:/quote/systemProductQuotes
   */
  systemProductQuotes = (
    data: Product,
    query?: {
      /** @format int32 */
      num?: number
    },
    configs = {}
  ) =>
    request<AjaxResult, AjaxResult>({
      url: `/quote/systemProductQuotes`,
      method: 'POST',
      ...configs,
      params: query,
      data: data
    })
  /**
   * No description
   *
   * @tags 报价接口
   * @name ExportQuoteOrderSnapshot
   * @summary 导出报价单快照
   * @request POST:/quote/snapshot/export
   */
  exportQuoteOrderSnapshot = (data: PricePage, configs = {}) =>
    request<void, AjaxResult>({
      url: `/quote/snapshot/export`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 报价接口
   * @name QuoteProductDiff
   * @summary 不同规格产品报价
   * @request POST:/quote/quoteProductDiff
   */
  quoteProductDiff = (data: QuoteDiffDTO, configs = {}) =>
    request<void, AjaxResult>({
      url: `/quote/quoteProductDiff`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 报价接口
   * @name QuoteProductBatch
   * @summary 批量报价（不导出）
   * @request POST:/quote/quoteProductBatch
   */
  quoteProductBatch = (data: QuoteDiffDTO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/quote/quoteProductBatch`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 报价接口
   * @name ProductQuotes
   * @summary 相同商品不同规格报价
   * @request POST:/quote/productQuoteList
   */
  productQuotes = (data: string[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/quote/productQuoteList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 报价接口
   * @name ExportResultExcel
   * @summary 导出产品测价结果
   * @request POST:/quote/productExport
   */
  exportResultExcel = (data: QuoteResultExportDTO[], configs = {}) =>
    request<void, AjaxResult>({
      url: `/quote/productExport`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 报价接口
   * @name OwnerProductQuote
   * @summary 单个商品报价
   * @request POST:/quote/ownerProductQuote
   */
  ownerProductQuote = (data: Product, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/quote/ownerProductQuote`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 报价接口
   * @name MultipleProductsQuote
   * @summary 多个商品报价
   * @request POST:/quote/multipleProductsQuote
   */
  multipleProductsQuote = (data: Product[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/quote/multipleProductsQuote`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 报价接口
   * @name GetItemsRedisDetails
   * @summary 获取公式下入参详情
   * @request POST:/quote/itemsDetails
   */
  getItemsRedisDetails = (data: QuoteDetailsDTO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/quote/itemsDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 报价接口
   * @name ImportProductInfo
   * @summary 导入不同规格产品信息
   * @request POST:/quote/importProductInfo
   */
  importProductInfo = (
    data: {
      /** @format binary */
      file?: File
    },
    configs = {}
  ) =>
    request<AjaxResult, AjaxResult>({
      url: `/quote/importProductInfo`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 报价接口
   * @name GiftBoxQuote
   * @summary 礼盒报价
   * @request POST:/quote/giftBoxQuote
   */
  giftBoxQuote = (data: string[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/quote/giftBoxQuote`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 报价接口
   * @name GetWidgetMoreList
   * @summary 获取部件更多报价结果缓存
   * @request POST:/quote/getWidgetMoreList
   */
  getWidgetMoreList = (
    query: {
      cacheKey: string
    },
    configs = {}
  ) =>
    request<AjaxResult, AjaxResult>({
      url: `/quote/getWidgetMoreList`,
      method: 'POST',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 报价接口
   * @name GetWidgetMoreBoxList
   * @summary 获取部件更多报价结果缓存
   * @request POST:/quote/getWidgetMoreBoxList
   */
  getWidgetMoreBoxList = (
    query: {
      cacheKey: string
    },
    configs = {}
  ) =>
    request<AjaxResult, AjaxResult>({
      url: `/quote/getWidgetMoreBoxList`,
      method: 'POST',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 报价接口
   * @name GetWidgetCombInfo
   * @summary 获取部件所有拼版信息缓存
   * @request POST:/quote/getWidgetCombList
   */
  getWidgetCombInfo = (data: WidgetCombInfoDTO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/quote/getWidgetCombList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 报价接口
   * @name GetSdProfitPrice
   * @summary 计算盛大利润价格
   * @request POST:/quote/getSdProfitPrice
   */
  getSdProfitPrice = (data: Record<string, string>, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/quote/getSdProfitPrice`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 报价接口
   * @name GetRedisQuoteDetails
   * @summary 获取公式测价详情缓存
   * @request POST:/quote/getRedisQuoteDetails
   */
  getRedisQuoteDetails = (data: QuoteDetailsDTO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/quote/getRedisQuoteDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 报价接口
   * @name GetQuoteOrderPage
   * @summary 获取报价单分页
   * @request POST:/quote/getQuoteOrderPage
   */
  getQuoteOrderPage = (data: PricePage, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/quote/getQuoteOrderPage`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 报价接口
   * @name GetProductQuoteSimpleInfo
   * @summary 获取商品报价详情简易信息
   * @request POST:/quote/getProductQuoteSimpleInfo
   */
  getProductQuoteSimpleInfo = (data: QuoteCacheDTO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/quote/getProductQuoteSimpleInfo`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 报价接口
   * @name GetProductQuoteInfo
   * @summary 获取商品报价详情缓存
   * @request POST:/quote/getProductQuoteInfo
   */
  getProductQuoteInfo = (data: QuoteCacheDTO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/quote/getProductQuoteInfo`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 报价接口
   * @name GetProductQuoteDiffResult
   * @summary 获取商品报价不同价格结果
   * @request POST:/quote/getProductQuoteDiffResult
   */
  getProductQuoteDiffResult = (data: QuoteCacheDTO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/quote/getProductQuoteDiffResult`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 报价接口
   * @name GetPriceRoleStrategy
   * @summary 获取用户策略类型
   * @request POST:/quote/getPriceRoleStrategy
   */
  getPriceRoleStrategy = (data: JsonNode, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/quote/getPriceRoleStrategy`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 报价接口
   * @name GetMorePlanResultCache
   * @summary 多款产品更多结果缓存
   * @request POST:/quote/getMorePlanResultCache
   */
  getMorePlanResultCache = (
    query: {
      cacheKey: string
    },
    configs = {}
  ) =>
    request<AjaxResult, AjaxResult>({
      url: `/quote/getMorePlanResultCache`,
      method: 'POST',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 报价接口
   * @name GetMateCraftDetails
   * @summary 获取材质工艺公式缓存
   * @request POST:/quote/getMateCraftDetails
   */
  getMateCraftDetails = (data: MateCraftDetailDTO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/quote/getMateCraftDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 报价接口
   * @name GetFreight
   * @summary 获取运费
   * @request POST:/quote/getFreight
   */
  getFreight = (data: FreightDTO, configs = {}) =>
    request<JsonNode, AjaxResult>({
      url: `/quote/getFreight`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 报价接口
   * @name GetFormulaParams
   * @summary 公式所有外部入参和中间箱变量
   * @request POST:/quote/getFormulaParams
   */
  getFormulaParams = (data: PricePage, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/quote/getFormulaParams`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 报价接口
   * @name FormulaPrice
   * @summary 公式测价
   * @request POST:/quote/formulaPrice
   */
  formulaPrice = (data: FormulaTestVO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/quote/formulaPrice`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 报价接口
   * @name FormulaPriceV2
   * @summary 公式测价V2
   * @request POST:/quote/formulaPriceV2
   */
  formulaPriceV2 = (data: FormulaTestVO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/quote/formulaPriceV2`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 报价接口
   * @name ExportResultExcel2
   * @summary 导出公式测价结果
   * @request POST:/quote/export
   * @originalName exportResultExcel
   * @duplicate
   */
  exportResultExcel2 = (data: QuoteExcelDTO, configs = {}) =>
    request<void, AjaxResult>({
      url: `/quote/export`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 报价接口
   * @name CostingProductQuote
   * @summary 成本报价策略报价
   * @request POST:/quote/costingProductQuote
   */
  costingProductQuote = (data: JsonNode, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/quote/costingProductQuote`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 报价接口
   * @name CacheUserCommodity
   * @request POST:/quote/cacheUser
   */
  cacheUserCommodity = (data: UserCacheDTO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/quote/cacheUser`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 报价接口
   * @name AppProductQuote
   * @summary 单个商品报价
   * @request POST:/quote/appProductQuote
   */
  appProductQuote = (data: JsonNode, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/quote/appProductQuote`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 报价接口
   * @name GetUserCommodity
   * @request GET:/quote/getUserCommodity
   */
  getUserCommodity = (
    query: {
      key: string
    },
    configs = {}
  ) =>
    request<AjaxResult, AjaxResult>({
      url: `/quote/getUserCommodity`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 报价接口
   * @name GetQuoteProdSnapshot
   * @summary 获取报价单产品快照
   * @request GET:/quote/getQuoteProdSnapshot
   */
  getQuoteProdSnapshot = (
    query: {
      quoteOrderCode: string
    },
    configs = {}
  ) =>
    request<AjaxResult, AjaxResult>({
      url: `/quote/getQuoteProdSnapshot`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 报价接口
   * @name GetQuoteOrderSimpleDetail
   * @summary 获取报价单简易详情
   * @request GET:/quote/getQuoteOrderSimpleDetail
   */
  getQuoteOrderSimpleDetail = (
    query: {
      quoteOrderCode: string
    },
    configs = {}
  ) =>
    request<AjaxResult, AjaxResult>({
      url: `/quote/getQuoteOrderSimpleDetail`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 报价接口
   * @name GetQuoteOrderManageDetail
   * @summary 获取报价单管理员详情
   * @request GET:/quote/getQuoteOrderManageDetail
   */
  getQuoteOrderManageDetail = (
    query: {
      quoteOrderCode: string
    },
    configs = {}
  ) =>
    request<AjaxResult, AjaxResult>({
      url: `/quote/getQuoteOrderManageDetail`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 报价接口
   * @name GetQuoteOrderDetail
   * @summary 获取报价单详情
   * @request GET:/quote/getQuoteOrderDetail
   */
  getQuoteOrderDetail = (
    query: {
      quoteOrderCode: string
    },
    configs = {}
  ) =>
    request<AjaxResult, AjaxResult>({
      url: `/quote/getQuoteOrderDetail`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 报价接口
   * @name GetQuoteCombDetail
   * @summary 获取组合产品详情
   * @request GET:/quote/getQuoteCombDetail
   */
  getQuoteCombDetail = (
    query: {
      quoteOrderCode: string
    },
    configs = {}
  ) =>
    request<AjaxResult, AjaxResult>({
      url: `/quote/getQuoteCombDetail`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 报价接口
   * @name GetPaintList
   * @summary 获取拼版图片
   * @request GET:/quote/getPaintList
   */
  getPaintList = (
    query: {
      quoteOrderCode: string
    },
    configs = {}
  ) =>
    request<AjaxResult, AjaxResult>({
      url: `/quote/getPaintList`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 报价接口
   * @name GetOrderExpress
   * @summary 获取报价单物流信息
   * @request GET:/quote/getOrderExpress
   */
  getOrderExpress = (
    query: {
      quoteOrderCode: string
    },
    configs = {}
  ) =>
    request<AjaxResult, AjaxResult>({
      url: `/quote/getOrderExpress`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 报价接口
   * @name GetExpressList
   * @summary 获取物流网点分页列表
   * @request GET:/quote/getExpressList
   */
  getExpressList = (configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/quote/getExpressList`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 报价接口
   * @name GetCraftCache
   * @request GET:/quote/getCraftCache
   */
  getCraftCache = (configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/quote/getCraftCache`,
      method: 'GET',
      ...configs
    })
}

export default new QuoteAPI()
