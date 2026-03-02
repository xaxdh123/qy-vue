import type {
  AfterSale,
  BaseMap,
  BasePage,
  DSDesignQo,
  DeliveryRequest,
  DsPurchaseOrderQo,
  ElectronicWaybillRequest,
  ErpProduceDesign,
  ExpressTemplateQueryRequest,
  FinishedProduct,
  JsonNode,
  PageJsonNode,
  RJsonNode,
  RMapStringObject,
  RObject,
  ReceiverInfo,
  SdQuote,
  WaybillRequest
} from './data-contracts'
import request from './http-client'

class RequestAPI {
  /**
   * No description
   *
   * @tags third-request
   * @name Upload
   * @request POST:/request/upload
   */
  upload = (
    query: {
      multipartFiles: File[]
    },
    configs = {}
  ) =>
    request<string, any>({
      url: `/request/upload`,
      method: 'POST',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags third-request
   * @name UploadFile
   * @request POST:/request/uploadFile
   */
  uploadFile = (
    query: {
      multipartFiles: File[]
      path: string
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/request/uploadFile`,
      method: 'POST',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags third-request
   * @name UpdateStockNum
   * @request POST:/request/updateStockNum
   */
  updateStockNum = (data: Record<string, any>[], configs = {}) =>
    request<JsonNode, any>({
      url: `/request/updateStockNum`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags third-request
   * @name UpdateReceiver
   * @request POST:/request/updateReceiver
   */
  updateReceiver = (data: ReceiverInfo, configs = {}) =>
    request<JsonNode, any>({
      url: `/request/updateReceiver`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags third-request
   * @name SetDesignRemark
   * @request POST:/request/setDesignRemark
   */
  setDesignRemark = (
    query: {
      node: JsonNode
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/request/setDesignRemark`,
      method: 'POST',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags third-request
   * @name SendOrder
   * @request POST:/request/sendOrder
   */
  sendOrder = (data: DeliveryRequest, configs = {}) =>
    request<JsonNode, any>({
      url: `/request/sendOrder`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags third-request
   * @name SendDirectOrder
   * @request POST:/request/sendDirectOrder
   */
  sendDirectOrder = (data: DeliveryRequest, configs = {}) =>
    request<RObject, any>({
      url: `/request/sendDirectOrder`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags third-request
   * @name SaveAppAfterSale
   * @request POST:/request/saveAppAfterSale
   */
  saveAppAfterSale = (data: AfterSale, configs = {}) =>
    request<JsonNode, any>({
      url: `/request/saveAppAfterSale`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags third-request
   * @name PushProduct
   * @request POST:/request/pushProduct
   */
  pushProduct = (data: Record<string, any>, configs = {}) =>
    request<string, any>({
      url: `/request/pushProduct`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags third-request
   * @name OwnerProductQuote
   * @summary 单个商品报价
   * @request POST:/request/ownerProductQuote
   */
  ownerProductQuote = (
    query: {
      st: string[]
    },
    data: FinishedProduct,
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/request/ownerProductQuote`,
      method: 'POST',
      ...configs,
      params: query,
      data: data
    })
  /**
   * No description
   *
   * @tags third-request
   * @name MarkIncCheck
   * @summary 标T审核
   * @request POST:/request/markIncCheck
   */
  markIncCheck = (data: BasePage, configs = {}) =>
    request<JsonNode, any>({
      url: `/request/markIncCheck`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags third-request
   * @name Logout
   * @request POST:/request/logout
   */
  logout = (configs = {}) =>
    request<string, any>({
      url: `/request/logout`,
      method: 'POST',
      ...configs
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetUserList
   * @summary 获取权限系统用户列表(可查询字段：deptId,userId,phonenumber)
   * @request POST:/request/getUserList
   */
  getUserList = (data?: BaseMap, configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getUserList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetUserByIds
   * @request POST:/request/getUserById
   */
  getUserByIds = (data: BasePage, configs = {}) =>
    request<RJsonNode, any>({
      url: `/request/getUserById`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetSimpleList
   * @request POST:/request/getSimpleList
   */
  getSimpleList = (configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getSimpleList`,
      method: 'POST',
      ...configs
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetSellingWareDetails
   * @summary 获取商品详情
   * @request POST:/request/getSellingWareDetails
   */
  getSellingWareDetails = (data: BasePage, configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getSellingWareDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetSdQuote
   * @request POST:/request/getSdQuote
   */
  getSdQuote = (data: SdQuote, configs = {}) =>
    request<RObject, any>({
      url: `/request/getSdQuote`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetS3LogisticsList
   * @request POST:/request/getS3LogisticsList
   */
  getS3LogisticsList = (data: JsonNode, configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getS3LogisticsList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetQuoteProdSnapshot
   * @summary 产品快照
   * @request POST:/request/getQuoteProdSnapshot
   */
  getQuoteProdSnapshot = (
    query: {
      quoteOrderCode: string
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/request/getQuoteProdSnapshot`,
      method: 'POST',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetQuoteOrderSimpleDetail
   * @summary 简易详情快照
   * @request POST:/request/getQuoteOrderSimpleDetail
   */
  getQuoteOrderSimpleDetail = (
    query: {
      quoteOrderCode: string
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/request/getQuoteOrderSimpleDetail`,
      method: 'POST',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetQuoteOrderManageDetail
   * @summary 管理员详情快照
   * @request POST:/request/getQuoteOrderManageDetail
   */
  getQuoteOrderManageDetail = (
    query: {
      quoteOrderCode: string
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/request/getQuoteOrderManageDetail`,
      method: 'POST',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetProductTemplateTree
   * @summary 获取策略模板树
   * @request POST:/request/getProductTemplateTree
   */
  getProductTemplateTree = (data: BasePage, configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getProductTemplateTree`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetProductOrgRelList
   * @request POST:/request/getProductOrgRelList
   */
  getProductOrgRelList = (data: BasePage, configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getProductOrgRelList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetProductList
   * @request POST:/request/getProductList
   */
  getProductList = (data: BasePage, configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getProductList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetProductCategory
   * @request POST:/request/getProductCategory
   */
  getProductCategory = (data: BasePage, configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getProductCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetProductCategoryVo
   * @request POST:/request/getProductCategoryVo
   */
  getProductCategoryVo = (data: BasePage, configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getProductCategoryVo`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetProductByCodes
   * @summary 获取产品列表
   * @request POST:/request/getProductByCodes
   */
  getProductByCodes = (data: string[], configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getProductByCodes`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetPrintTemplate
   * @request POST:/request/getPrintTemplate
   */
  getPrintTemplate = (data: ExpressTemplateQueryRequest, configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getPrintTemplate`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetElectronicWaybill
   * @request POST:/request/getElectronicWaybill
   */
  getElectronicWaybill = (data: ElectronicWaybillRequest, configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getElectronicWaybill`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetElectronicBill
   * @request POST:/request/getElectronicBill
   */
  getElectronicBill = (data: WaybillRequest, configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getElectronicBill`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetDsTypesetting
   * @request GET:/request/getDsTypesetting
   */
  getDsTypesetting = (configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getDsTypesetting`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetDsTypesetting2
   * @request POST:/request/getDsTypesetting
   * @originalName getDsTypesetting
   * @duplicate
   */
  getDsTypesetting2 = (
    query: {
      dsTypesettingNo: string
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/request/getDsTypesetting`,
      method: 'POST',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetDsTypesettingRel
   * @request POST:/request/getDsTypesettingRel
   */
  getDsTypesettingRel = (configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getDsTypesettingRel`,
      method: 'POST',
      ...configs
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetDsTypesettingByNo
   * @request POST:/request/getDsTypesettingByNo
   */
  getDsTypesettingByNo = (data: string[], configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getDsTypesettingByNo`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetDsSkuPage
   * @request POST:/request/getDsSkuPage
   */
  getDsSkuPage = (
    query: {
      /** @uniqueItems true */
      strings: string[]
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/request/getDsSkuPage`,
      method: 'POST',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetDsPurchaseOrder
   * @request POST:/request/getDsPurchaseOrder
   */
  getDsPurchaseOrder = (data: DsPurchaseOrderQo, configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getDsPurchaseOrder`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetDsCraft
   * @request POST:/request/getDsCraft
   */
  getDsCraft = (configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getDsCraft`,
      method: 'POST',
      ...configs
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetDesignPage
   * @request POST:/request/getDesignPage
   */
  getDesignPage = (data: DSDesignQo, configs = {}) =>
    request<PageJsonNode, any>({
      url: `/request/getDesignPage`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetDesignPage2
   * @request POST:/request/getDesignPage2
   */
  getDesignPage2 = (data: DSDesignQo, configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getDesignPage2`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetDeptList
   * @summary 获取权限系统部门列表(可查询字段：deptName 部门名称)
   * @request POST:/request/getDeptList
   */
  getDeptList = (data?: BaseMap, configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getDeptList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetD3Design
   * @request POST:/request/getD3Design
   */
  getD3Design = (data: number[], configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getD3Design`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetBoxList
   * @summary 单个商品报价
   * @request POST:/request/getBoxList
   */
  getBoxList = (data: BasePage, configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getBoxList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetBingLogDetails
   * @request POST:/request/getBingLogDetails
   */
  getBingLogDetails = (data: JsonNode, configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getBingLogDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetBinLog
   * @request POST:/request/getBinLog
   */
  getBinLog = (data: BasePage, configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getBinLog`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetAllSellingWare
   * @summary 获取商品列表
   * @request POST:/request/getAllSellingWare
   */
  getAllSellingWare = (data: BasePage, configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getAllSellingWare`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetAllSellingWarePage
   * @summary 获取商品列表(分页)
   * @request POST:/request/getAllSellingWarePage
   */
  getAllSellingWarePage = (data: BasePage, configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getAllSellingWarePage`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags third-request
   * @name ForwardFile
   * @request POST:/request/forward
   */
  forwardFile = (
    query: {
      multipartFiles: File[]
    },
    configs = {}
  ) =>
    request<string, any>({
      url: `/request/forward`,
      method: 'POST',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags third-request
   * @name EditNotice
   * @request POST:/request/editNotice
   */
  editNotice = (data: Record<string, string>, configs = {}) =>
    request<JsonNode, any>({
      url: `/request/editNotice`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags third-request
   * @name CusSaleOrder
   * @request POST:/request/cusSaleOrder
   */
  cusSaleOrder = (data: JsonNode, configs = {}) =>
    request<JsonNode, any>({
      url: `/request/cusSaleOrder`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags third-request
   * @name AddNotice
   * @request POST:/request/addNotice
   */
  addNotice = (data: Record<string, string>, configs = {}) =>
    request<JsonNode, any>({
      url: `/request/addNotice`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags third-request
   * @name UpdateDsRemark
   * @request GET:/request/updateDsRemark
   */
  updateDsRemark = (
    query: {
      workId: string
      remark: string
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/request/updateDsRemark`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags third-request
   * @name SetDesignFlag
   * @request GET:/request/setDesignFlag
   */
  setDesignFlag = (
    query: {
      /** @format int64 */
      id: number
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/request/setDesignFlag`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags third-request
   * @name Search
   * @request GET:/request/search
   */
  search = (
    query: {
      search: string
      /** @format int32 */
      page: number
      /** @format int32 */
      pageSize: number
      sort: string
      /** @format int32 */
      ascending: number
    },
    configs = {}
  ) =>
    request<RJsonNode, any>({
      url: `/request/search`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags third-request
   * @name PdfTo
   * @request GET:/request/pdf_to_cos
   */
  pdf_to = (
    query: {
      design_code: string
      shop_name: string
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/request/pdf_to_cos`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags third-request
   * @name Move
   * @request GET:/request/move
   */
  move = (
    query: {
      path: string
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/request/move`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetPdf
   * @request GET:/request/get_pdf_result
   */
  get_pdf = (
    query: {
      id: string
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/request/get_pdf_result`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetWorkText
   * @request GET:/request/getWorkText
   */
  getWorkText = (
    query: {
      id: string
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/request/getWorkText`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetWorkTextMap
   * @request GET:/request/getWorkTextMap
   */
  getWorkTextMap = (
    query: {
      id: string
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/request/getWorkTextMap`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetWarehouse
   * @summary 获取点三仓库
   * @request GET:/request/getWarehouse
   */
  getWarehouse = (configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getWarehouse`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetThirdAfterOrder
   * @request GET:/request/getThirdAfterOrder
   */
  getThirdAfterOrder = (
    query: {
      code: string
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/request/getThirdAfterOrder`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetSpus
   * @request GET:/request/getSpus
   */
  getSpus = (configs = {}) =>
    request<RObject, any>({
      url: `/request/getSpus`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetSellingWareCategory
   * @summary 获取商品列表分类
   * @request GET:/request/getSellingWareCategory
   */
  getSellingWareCategory = (configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getSellingWareCategory`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetSellingChildCategory
   * @request GET:/request/getSellingChildCategory
   */
  getSellingChildCategory = (
    query: {
      conditions: string
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/request/getSellingChildCategory`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetSjOrder
   * @request GET:/request/getSJOrder
   */
  getSjOrder = (
    query: {
      code: string
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/request/getSJOrder`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetSjByCode
   * @request GET:/request/getSJOrderByOrderCode
   */
  getSjByCode = (
    query: {
      orderCode: string
    },
    configs = {}
  ) =>
    request<ErpProduceDesign[], any>({
      url: `/request/getSJOrderByOrderCode`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetSjByOrderCode
   * @request GET:/request/getSJByOrderCode
   */
  getSjByOrderCode = (
    query: {
      orderCode: string
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/request/getSJByOrderCode`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetRouters
   * @request GET:/request/getRouters
   */
  getRouters = (configs = {}) =>
    request<string, any>({
      url: `/request/getRouters`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetRefundReason
   * @summary 售后原因
   * @request GET:/request/getRefundReason
   */
  getRefundReason = (configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getRefundReason`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetRebateServer
   * @summary 获取点三T单服务商
   * @request GET:/request/getRebateServer
   */
  getRebateServer = (configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getRebateServer`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetReason
   * @summary 获取点三返现单驳回原因
   * @request GET:/request/getReason
   */
  getReason = (configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getReason`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetRealFileServer
   * @summary 获取真实文件服务器IP
   * @request GET:/request/getRealFileServer
   */
  getRealFileServer = (configs = {}) =>
    request<RMapStringObject, any>({
      url: `/request/getRealFileServer`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetPayment
   * @summary 获取点三返现单公式账号
   * @request GET:/request/getPayment
   */
  getPayment = (configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getPayment`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetOriginalCategory
   * @summary 获取商品原始列表分类
   * @request GET:/request/getOriginalCategory
   */
  getOriginalCategory = (configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getOriginalCategory`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetOrder
   * @request GET:/request/getOrder
   */
  getOrder = (
    query: {
      cusName: string
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/request/getOrder`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetOrderByNo
   * @request GET:/request/getOrderByNo
   */
  getOrderByNo = (
    query: {
      code: string
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/request/getOrderByNo`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetMpzjToken
   * @request GET:/request/getMpzjToken
   */
  getMpzjToken = (configs = {}) =>
    request<string, any>({
      url: `/request/getMpzjToken`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetMpzjProductList
   * @request GET:/request/getMpzjProductList
   */
  getMpzjProductList = (configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getMpzjProductList`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetMpzjProductDetail
   * @request GET:/request/getMpzjProductDetail
   */
  getMpzjProductDetail = (
    query: {
      productID: string
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/request/getMpzjProductDetail`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetLogisticsPartner
   * @request GET:/request/getLogisticsPartner
   */
  getLogisticsPartner = (configs = {}) =>
    request<RObject, any>({
      url: `/request/getLogisticsPartner`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetLikeProduct
   * @request GET:/request/getLikeProduct
   */
  getLikeProduct = (
    query: {
      name: string
    },
    configs = {}
  ) =>
    request<string, any>({
      url: `/request/getLikeProduct`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetInventorySku
   * @request GET:/request/getInventorySku
   */
  getInventorySku = (configs = {}) =>
    request<string, any>({
      url: `/request/getInventorySku`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetInfo
   * @request GET:/request/getInfo
   */
  getInfo = (configs = {}) =>
    request<string, any>({
      url: `/request/getInfo`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetGoodsList
   * @request GET:/request/getGoodsList
   */
  getGoodsList = (
    query: {
      name: string
    },
    configs = {}
  ) =>
    request<string, any>({
      url: `/request/getGoodsList`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetGoodsDetails
   * @request GET:/request/getGoodsDetails
   */
  getGoodsDetails = (
    query: {
      code: string
    },
    configs = {}
  ) =>
    request<string, any>({
      url: `/request/getGoodsDetails`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetGifts
   * @summary 获取点三礼品
   * @request GET:/request/getGifts
   */
  getGifts = (configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getGifts`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetExpressList
   * @request GET:/request/getExpressList
   */
  getExpressList = (
    query: {
      waybillCode: string
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/request/getExpressList`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetEditAddrUrl
   * @request GET:/request/getEditAddrUrl
   */
  getEditAddrUrl = (
    query: {
      id: string
      content: string
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/request/getEditAddrUrl`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetDesigner
   * @request GET:/request/getDesigner
   */
  getDesigner = (configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getDesigner`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetDesignerList
   * @request GET:/request/getDesignerList
   */
  getDesignerList = (
    query?: {
      name?: string
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/request/getDesignerList`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetDesignType
   * @summary 获取点三稿件类型
   * @request GET:/request/getDesignType
   */
  getDesignType = (configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getDesignType`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetDesignInfo
   * @request GET:/request/getDesignInfo
   */
  getDesignInfo = (
    query: {
      id: string
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/request/getDesignInfo`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetDesignData
   * @request GET:/request/getDesignData
   */
  getDesignData = (
    query: {
      order: string
    },
    configs = {}
  ) =>
    request<ErpProduceDesign[], any>({
      url: `/request/getDesignData`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetDesignByOrder
   * @request GET:/request/getDesignByOrder
   */
  getDesignByOrder = (
    query: {
      order: string
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/request/getDesignByOrder`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetD3DesignByWorkCode
   * @request GET:/request/getD3DesignByWorkCode
   */
  getD3DesignByWorkCode = (
    query: {
      workCode: string
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/request/getD3DesignByWorkCode`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetCustomProp
   * @request GET:/request/getCustomProp
   */
  getCustomProp = (
    query: {
      id: string
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/request/getCustomProp`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetCraftDetails
   * @request GET:/request/getCraftDetails
   */
  getCraftDetails = (
    query: {
      code: string
    },
    configs = {}
  ) =>
    request<string, any>({
      url: `/request/getCraftDetails`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetChildCategory
   * @request GET:/request/getChildCategory
   */
  getChildCategory = (
    query: {
      conditions: string
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/request/getChildCategory`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetAreaTree
   * @request GET:/request/getAreaTree
   */
  getAreaTree = (configs = {}) =>
    request<RObject, any>({
      url: `/request/getAreaTree`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetAfterSaleReason
   * @request GET:/request/getAfterSaleReason
   */
  getAfterSaleReason = (configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getAfterSaleReason`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetAfterSaleByCode
   * @request GET:/request/getAfterSaleByCode
   */
  getAfterSaleByCode = (configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getAfterSaleByCode`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags third-request
   * @name GetAdminToken
   * @request GET:/request/getAdminToken
   */
  getAdminToken = (configs = {}) =>
    request<string, any>({
      url: `/request/getAdminToken`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags third-request
   * @name Download
   * @request GET:/request/download
   */
  download = (
    query: {
      path: string
    },
    configs = {}
  ) =>
    request<void, any>({
      url: `/request/download`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags third-request
   * @name CancelElectronicBill
   * @request GET:/request/cancelElectronicBill
   */
  cancelElectronicBill = (
    query: {
      waybillCode: string
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/request/cancelElectronicBill`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags third-request
   * @name AiToPdf
   * @request GET:/request/aiToPdf
   */
  aiToPdf = (
    query: {
      filePath: string
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/request/aiToPdf`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new RequestAPI()
